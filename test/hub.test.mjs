import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import { createApp } from '../server/index.mjs'
import { hashPassword } from '../server/db.mjs'

async function startHub(upstreamPort) {
  const pwHash = hashPassword('test-password')
  const { app, db, store } = createApp({ dbPath: ':memory:', adminPasswordHash: pwHash, zenConfigPath: 'C:/nonexistent/zen-config.json' })
  const server = app.listen(0)
  await once(server, 'listening')
  const base = `http://127.0.0.1:${server.address().port}`
  return { base, db, store, server, upstreamPort }
}

test('管理端登录、模型 CRUD、中心密钥与 OpenAI 兼容转发', async () => {
  const seenAuth = []
  const upstream = http.createServer((req, res) => {
    let body = ''
    req.on('data', c => { body += c })
    req.on('end', () => {
      seenAuth.push({ auth: req.headers.authorization, body: JSON.parse(body || '{}') })
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ id: 'chatcmpl-1', object: 'chat.completion', choices: [{ message: { content: 'ok' } }], usage: { prompt_tokens: 3, completion_tokens: 1 } }))
    })
  })
  upstream.listen(0)
  await once(upstream, 'listening')
  const { base, server, store } = await startHub(upstream.address().port)
  try {
    // 未登录不能访问管理 API
    const unauth = await fetch(`${base}/api/ai-model/models/saved`)
    assert.equal(unauth.status, 401)

    const login = await (await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test-password' }),
    })).json()
    const admin = { 'Content-Type': 'application/json', 'x-admin-token': login.token }

    // 新增模型
    const created = await (await fetch(`${base}/api/ai-model/models`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({
        name: 'Test Model', endpoint: `http://127.0.0.1:${upstream.address().port}/v1`,
        model: 'demo-model', apiKey: 'sk-upstream-secret', planName: 'Test Plan',
      }),
    })).json()
    assert.equal(created.model.apiKeyMasked, 'sk-ups****cret')
    assert.ok(!JSON.stringify(created).includes('sk-upstream-secret'))

    // 复用供应商凭据
    const cred = await (await fetch(`${base}/api/ai-model/provider-credential?endpoint=${encodeURIComponent(`http://127.0.0.1:${upstream.address().port}/v1`)}`, { headers: admin })).json()
    assert.equal(cred.apiKey, 'sk-upstream-secret')

    // 创建中心密钥
    const keyRes = await (await fetch(`${base}/api/hub/keys`, {
      method: 'POST', headers: admin, body: JSON.stringify({ name: 'laptop' }),
    })).json()
    assert.ok(keyRes.key.startsWith('ak_'))

    // 对外查询目录（只带中心密钥）
    const pubHeaders = { Authorization: `Bearer ${keyRes.key}` }
    const models = await (await fetch(`${base}/v1/models`, { headers: pubHeaders })).json()
    assert.equal(models.data.length, 1)
    assert.equal(models.data[0].id, 'demo-model')
    assert.ok(!JSON.stringify(models).includes('sk-upstream-secret'))

    const providers = await (await fetch(`${base}/v1/providers`, { headers: pubHeaders })).json()
    assert.equal(providers.data.length, 1)
    assert.equal(providers.data[0].planNames[0], 'Test Plan')

    // 对外 OpenAI 兼容转发
    const chat = await (await fetch(`${base}/v1/chat/completions`, {
      method: 'POST', headers: { ...pubHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'demo-model', messages: [{ role: 'user', content: 'hi' }] }),
    })).json()
    assert.equal(chat.choices[0].message.content, 'ok')
    assert.equal(seenAuth.at(-1).auth, 'Bearer sk-upstream-secret')
    assert.equal(seenAuth.at(-1).body.model, 'demo-model')

    // 调用日志
    const logs = await (await fetch(`${base}/api/hub/logs`, { headers: admin })).json()
    assert.equal(logs.logs.length, 1)
    assert.equal(logs.logs[0].status, 200)
    assert.equal(logs.logs[0].client_key_name, 'laptop')
  } finally {
    server.close(); upstream.close()
  }
})
