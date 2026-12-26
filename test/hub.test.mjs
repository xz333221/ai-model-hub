import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import { createApp } from '../server/index.mjs'
import { hashPassword } from '../server/db.mjs'

async function startHub() {
  const { app, db, store } = createApp({
    dbPath: ':memory:',
    adminPasswordHash: hashPassword('test-password'),
    zenConfigPath: 'C:/nonexistent/zen-config.json',
  })
  const server = app.listen(0)
  await once(server, 'listening')
  return { base: `http://127.0.0.1:${server.address().port}`, db, store, server }
}

async function startUpstream() {
  const seen = []
  const server = http.createServer((req, res) => {
    let body = ''
    req.on('data', c => { body += c })
    req.on('end', () => {
      seen.push({ auth: req.headers.authorization, body: JSON.parse(body || '{}') })
      if (JSON.parse(body || '{}').stream) {
        res.writeHead(200, { 'Content-Type': 'text/event-stream' })
        res.write('data: {"choices":[{"delta":{"content":"he"}}]}\n\n')
        res.write('data: {"choices":[{"delta":{"content":"llo"}}],"usage":{"prompt_tokens":3,"completion_tokens":2}}\n\n')
        res.end('data: [DONE]\n\n')
        return
      }
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({
        id: 'chatcmpl-1', object: 'chat.completion',
        choices: [{ message: { content: 'ok' } }],
        usage: { prompt_tokens: 3, completion_tokens: 1 },
      }))
    })
  })
  server.listen(0)
  await once(server, 'listening')
  return { server, port: server.address().port, seen }
}

test('登录鉴权、模型 CRUD、套餐、中心密钥与 OpenAI 兼容转发（含流式）', async () => {
  const upstream = await startUpstream()
  const { base, db, server } = await startHub()
  try {
    // 未登录不能访问管理 API
    assert.equal((await fetch(`${base}/api/models`)).status, 401)
    // 密码错误
    assert.equal((await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'wrong' }),
    })).status, 401)

    const login = await (await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test-password' }),
    })).json()
    assert.ok(login.token)
    const admin = { 'Content-Type': 'application/json', 'x-admin-token': login.token }

    // 套餐
    const plan = await (await fetch(`${base}/api/plans`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({ name: 'Coding Plan', provider: '火山方舟', quota: '每月 5 亿 tokens', price: '¥199/月' }),
    })).json()
    assert.equal(plan.plan.name, 'Coding Plan')

    // 新增模型（归属套餐）
    const endpoint = `http://127.0.0.1:${upstream.port}/v1`
    const created = await (await fetch(`${base}/api/models`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({ name: 'Test Model', endpoint, model: 'demo-model', apiKey: 'sk-upstream-secret', planId: plan.plan.id, tags: ['主力'] }),
    })).json()
    assert.equal(created.model.apiKeyMasked, 'sk-ups****cret')
    assert.equal(created.model.planName, 'Coding Plan')
    assert.ok(!JSON.stringify(created).includes('sk-upstream-secret'))

    // ai-model-form 兼容路由：复用供应商凭据
    const cred = await (await fetch(`${base}/api/ai-model/provider-credential?endpoint=${encodeURIComponent(endpoint)}`, { headers: admin })).json()
    assert.equal(cred.apiKey, 'sk-upstream-secret')

    // 中心密钥（限定模型 + 权限）
    const keyRes = await (await fetch(`${base}/api/keys`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({ name: 'laptop', allowModels: created.model.id, scopes: ['models:read', 'chat:invoke'] }),
    })).json()
    assert.ok(keyRes.key.startsWith('ak_'))
    const pub = { Authorization: `Bearer ${keyRes.key}` }

    // 目录查询：不泄露真实 Key
    const models = await (await fetch(`${base}/v1/models`, { headers: pub })).json()
    assert.equal(models.data.length, 1)
    assert.equal(models.data[0].id, 'demo-model')
    assert.ok(!JSON.stringify(models).includes('sk-upstream-secret'))
    const providers = await (await fetch(`${base}/v1/providers`, { headers: pub })).json()
    assert.equal(providers.data[0].plan_names[0], 'Coding Plan')

    // 非流式转发
    const chat = await (await fetch(`${base}/v1/chat/completions`, {
      method: 'POST', headers: { ...pub, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'demo-model', messages: [{ role: 'user', content: 'hi' }] }),
    })).json()
    assert.equal(chat.choices[0].message.content, 'ok')
    assert.equal(upstream.seen.at(-1).auth, 'Bearer sk-upstream-secret')
    assert.equal(upstream.seen.at(-1).body.model, 'demo-model')

    // 流式转发：逐块透传，且中心自动注入 stream_options 拿 usage
    const streamRes = await fetch(`${base}/v1/chat/completions`, {
      method: 'POST', headers: { ...pub, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'demo-model', messages: [{ role: 'user', content: 'hi' }], stream: true }),
    })
    assert.equal(streamRes.status, 200)
    assert.match(streamRes.headers.get('content-type') || '', /text\/event-stream/)
    const streamText = await streamRes.text()
    assert.match(streamText, /"content":"he"/)
    assert.match(streamText, /\[DONE\]/)
    assert.deepEqual(upstream.seen.at(-1).body.stream_options, { include_usage: true })

    // 调用日志（含流式 token 统计）
    const logs = await (await fetch(`${base}/api/logs?limit=10`, { headers: admin })).json()
    assert.equal(logs.total, 2)
    assert.equal(logs.logs[0].clientKeyName, 'laptop')
    assert.ok(logs.logs.some(l => l.stream && l.completionTokens === 2))

    // 停用模型后对外不可见、不可调用
    await fetch(`${base}/api/models/${created.model.id}`, { method: 'PATCH', headers: admin, body: JSON.stringify({ enabled: false }) })
    const afterDisable = await (await fetch(`${base}/v1/models`, { headers: pub })).json()
    assert.equal(afterDisable.data.length, 0)
    const denied = await fetch(`${base}/v1/chat/completions`, {
      method: 'POST', headers: { ...pub, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'demo-model', messages: [] }),
    })
    assert.equal(denied.status, 404)

    // 缺少权限的密钥无法调用
    const readOnly = await (await fetch(`${base}/api/keys`, {
      method: 'POST', headers: admin, body: JSON.stringify({ name: 'readonly', scopes: ['models:read'] }),
    })).json()
    const noScope = await fetch(`${base}/v1/chat/completions`, {
      method: 'POST', headers: { Authorization: `Bearer ${readOnly.key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'demo-model', messages: [] }),
    })
    assert.equal(noScope.status, 403)
    db.close()
  } finally {
    server.close(); upstream.server.close()
  }
})

test('GET /v1/sync/models：返回启用且密钥允许的模型完整配置（含上游 apiKey 原文）', async () => {
  const { base, db, server } = await startHub()
  try {
    const login = await (await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test-password' }),
    })).json()
    const admin = { 'Content-Type': 'application/json', 'x-admin-token': login.token }

    const plan = await (await fetch(`${base}/api/plans`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({ name: 'Token Plan' }),
    })).json()
    const m1 = await (await fetch(`${base}/api/models`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({
        name: 'Qwen Max', endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-max',
        apiKey: 'sk-upstream-1', accessKeyId: 'ak-1', secretAccessKey: 'sk-secret-1',
        planId: plan.plan.id, tags: ['主力', '国内'], isDefault: true,
      }),
    })).json()
    const m2 = await (await fetch(`${base}/api/models`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({
        name: 'DeepSeek', endpoint: 'https://api.deepseek.com/v1', model: 'deepseek-chat', apiKey: 'sk-upstream-2',
      }),
    })).json()
    // 停用的模型不返回
    await fetch(`${base}/api/models/${m2.model.id}`, {
      method: 'PATCH', headers: admin, body: JSON.stringify({ enabled: false }),
    })

    // 缺少 models:read 权限被拒
    const noScopeKey = await (await fetch(`${base}/api/keys`, {
      method: 'POST', headers: admin, body: JSON.stringify({ name: 'chat-only', scopes: ['chat:invoke'] }),
    })).json()
    assert.equal((await fetch(`${base}/v1/sync/models`, {
      headers: { Authorization: `Bearer ${noScopeKey.key}` },
    })).status, 403)

    // 允许全部模型的密钥
    const keyAll = await (await fetch(`${base}/api/keys`, {
      method: 'POST', headers: admin, body: JSON.stringify({ name: 'g-ai', scopes: ['models:read'] }),
    })).json()
    const all = await (await fetch(`${base}/v1/sync/models`, {
      headers: { Authorization: `Bearer ${keyAll.key}` },
    })).json()
    assert.equal(all.object, 'list')
    assert.equal(all.models.length, 1)
    assert.deepEqual(all.models[0], {
      hub_id: String(m1.model.id),
      name: 'Qwen Max',
      endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      model: 'qwen-max',
      apiKey: 'sk-upstream-1',
      accessKeyId: 'ak-1',
      secretAccessKey: 'sk-secret-1',
      isDefault: true,
      enabled: true,
      tags: ['主力', '国内'],
      planName: 'Token Plan',
    })

    // allow_models 限制生效
    const limited = await (await fetch(`${base}/api/keys`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({ name: 'limited', scopes: ['models:read'], allowModels: String(m2.model.id) }),
    })).json()
    const empty = await (await fetch(`${base}/v1/sync/models`, {
      headers: { Authorization: `Bearer ${limited.key}` },
    })).json()
    assert.equal(empty.models.length, 0)
    db.close()
  } finally {
    server.close()
  }
})

test('IP 白名单：开启后只放行白名单内 IP，回环始终放行', async () => {
  const { base, db, server } = await startHub()
  try {
    const login = await (await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test-password' }),
    })).json()
    const admin = { 'Content-Type': 'application/json', 'x-admin-token': login.token }
    const key = await (await fetch(`${base}/api/keys`, {
      method: 'POST', headers: admin, body: JSON.stringify({ name: 'ip-test' }),
    })).json()

    // 开启前：任何 IP 都能访问
    assert.equal((await fetch(`${base}/v1/models`, { headers: { Authorization: `Bearer ${key.key}`, 'x-real-ip': '8.8.8.8' } })).status, 200)

    // 当前 IP 不在白名单时，拒绝开启
    const refuse = await fetch(`${base}/api/ip-whitelist/toggle`, {
      method: 'POST', headers: { ...admin, 'x-real-ip': '8.8.8.8' }, body: JSON.stringify({ enabled: true }),
    })
    assert.equal(refuse.status, 400)

    assert.equal((await fetch(`${base}/api/ip-whitelist`, {
      method: 'POST', headers: { ...admin, 'x-real-ip': '8.8.8.8' }, body: JSON.stringify({ rule: '8.8.8.8', note: 'home' }),
    })).status, 201)
    assert.equal((await fetch(`${base}/api/ip-whitelist`, {
      method: 'POST', headers: { ...admin, 'x-real-ip': '8.8.8.8' }, body: JSON.stringify({ rule: 'not-an-ip' }),
    })).status, 400)
    assert.equal((await fetch(`${base}/api/ip-whitelist/toggle`, {
      method: 'POST', headers: { ...admin, 'x-real-ip': '8.8.8.8' }, body: JSON.stringify({ enabled: true }),
    })).status, 200)

    // 白名单内放行 / 外拦截 / 回环放行
    assert.equal((await fetch(`${base}/v1/models`, { headers: { Authorization: `Bearer ${key.key}`, 'x-real-ip': '8.8.8.8' } })).status, 200)
    assert.equal((await fetch(`${base}/v1/models`, { headers: { Authorization: `Bearer ${key.key}`, 'x-real-ip': '9.9.9.9' } })).status, 403)
    assert.equal((await fetch(`${base}/api/models`, { headers: { ...admin, 'x-real-ip': '9.9.9.9' } })).status, 403)
    assert.equal((await fetch(`${base}/v1/models`, { headers: { Authorization: `Bearer ${key.key}` } })).status, 200)

    // 关闭后恢复
    assert.equal((await fetch(`${base}/api/ip-whitelist/toggle`, {
      method: 'POST', headers: { ...admin, 'x-real-ip': '8.8.8.8' }, body: JSON.stringify({ enabled: false }),
    })).status, 200)
    assert.equal((await fetch(`${base}/v1/models`, { headers: { Authorization: `Bearer ${key.key}`, 'x-real-ip': '9.9.9.9' } })).status, 200)
    db.close()
  } finally {
    server.close()
  }
})

test('登录限流：连续失败后被限流', async () => {
  const { base, db, server } = await startHub()
  try {
    let last = 0
    for (let i = 0; i < 10; i += 1) {
      const r = await fetch(`${base}/api/admin/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-real-ip': '5.5.5.5' },
        body: JSON.stringify({ password: 'nope' }),
      })
      last = r.status
    }
    assert.equal(last, 429)
    db.close()
  } finally {
    server.close()
  }
})

test('SavedModelList 适配路由：复制、删除、单测、额度、排序、导入导出', async () => {
  const upstream = await startUpstream()
  const { base, db, server } = await startHub()
  try {
    const login = await (await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test-password' }),
    })).json()
    const admin = { 'Content-Type': 'application/json', 'x-admin-token': login.token }

    // 未登录访问新增路由均返回 401
    for (const [method, path] of [
      ['GET', '/api/ai-model/models/saved'],
      ['GET', '/api/ai-model/models/export'],
      ['POST', '/api/ai-model/models/reorder'],
      ['POST', '/api/ai-model/models/import'],
      ['DELETE', '/api/ai-model/models/1'],
      ['POST', '/api/ai-model/models/1/copy'],
      ['POST', '/api/ai-model/models/1/test'],
      ['GET', '/api/ai-model/models/1/quota'],
    ]) {
      assert.equal((await fetch(`${base}${path}`, { method })).status, 401, `${method} ${path}`)
    }

    const endpoint = `http://127.0.0.1:${upstream.port}/v1`
    const a = await (await fetch(`${base}/api/ai-model/models`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({ endpoint, modelName: 'demo-a', displayName: 'Model A', apiKey: 'sk-upstream-secret' }),
    })).json()
    assert.ok(a.id)
    const b = await (await fetch(`${base}/api/ai-model/models`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({ endpoint, modelName: 'demo-b', displayName: 'Model B', apiKey: 'sk-upstream-secret' }),
    })).json()
    assert.notEqual(a.id, b.id)
    assert.ok(!JSON.stringify(a).includes('sk-upstream-secret'))

    // saved 列表
    const saved = await (await fetch(`${base}/api/ai-model/models/saved`, { headers: admin })).json()
    assert.equal(saved.models.length, 2)
    assert.equal(saved.models[0].displayName, 'Model A')

    // 单个测试（用库里的 key）并记录探测结果
    const tested = await (await fetch(`${base}/api/ai-model/models/${a.id}/test`, { method: 'POST', headers: admin })).json()
    assert.equal(tested.ok, true)
    assert.equal(typeof tested.latencyMs, 'number')
    assert.equal(upstream.seen.at(-1).auth, 'Bearer sk-upstream-secret')
    const rowA = db.prepare('SELECT last_ok FROM models WHERE id = ?').get(String(a.id))
    assert.equal(rowA.last_ok, 1)
    assert.equal((await fetch(`${base}/api/ai-model/models/99999/test`, { method: 'POST', headers: admin })).status, 404)

    // 额度：不支持的供应商返回 { ok: true, supported: false }
    const quota = await (await fetch(`${base}/api/ai-model/models/${a.id}/quota`, { headers: admin })).json()
    assert.deepEqual(quota, { ok: true, supported: false })

    // 复制：带上原 key，不抢默认
    const copied = await (await fetch(`${base}/api/ai-model/models/${a.id}/copy`, {
      method: 'POST', headers: admin, body: JSON.stringify({ displayName: 'Model A 副本' }),
    })).json()
    assert.ok(copied.id)
    assert.equal(copied.model.displayName, 'Model A 副本')
    assert.equal(copied.model.isDefault, false)
    const copyTest = await (await fetch(`${base}/api/ai-model/models/${copied.id}/test`, { method: 'POST', headers: admin })).json()
    assert.equal(copyTest.ok, true)
    assert.equal(upstream.seen.at(-1).auth, 'Bearer sk-upstream-secret')

    // 排序：传完整 ids
    const reorder = await fetch(`${base}/api/ai-model/models/reorder`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({ ids: [copied.id, b.id, a.id] }),
    })
    assert.equal(reorder.status, 200)
    const reordered = await (await fetch(`${base}/api/ai-model/models/saved`, { headers: admin })).json()
    assert.deepEqual(reordered.models.map(m => m.id), [copied.id, b.id, a.id])
    const badOrder = await fetch(`${base}/api/ai-model/models/reorder`, {
      method: 'POST', headers: admin, body: JSON.stringify({ ids: [a.id] }),
    })
    assert.equal(badOrder.status, 400)

    // 导出：含明文 key 与 models 数组
    const exported = await (await fetch(`${base}/api/ai-model/models/export`, { headers: admin })).json()
    assert.equal(exported.version, 1)
    assert.ok(exported.exportedAt)
    assert.equal(exported.models.length, 3)
    const expA = exported.models.find(m => m.displayName === 'Model A')
    assert.equal(expA.endpoint, endpoint)
    assert.equal(expA.displayName, 'Model A')
    assert.equal(expA.apiKey, 'sk-upstream-secret')
    assert.equal(typeof expA.isDefault, 'boolean')

    // 删除
    const del = await (await fetch(`${base}/api/ai-model/models/${b.id}`, { method: 'DELETE', headers: admin })).json()
    assert.equal(del.message, '删除成功')
    assert.equal((await fetch(`${base}/api/ai-model/models/${b.id}`, { method: 'DELETE', headers: admin })).status, 404)
    const afterDel = await (await fetch(`${base}/api/ai-model/models/saved`, { headers: admin })).json()
    assert.equal(afterDel.models.length, 2)

    // 导入：导出的 3 条中 2 条已存在跳过、被删的 1 条重新导入
    const imp = await (await fetch(`${base}/api/ai-model/models/import`, {
      method: 'POST', headers: admin, body: JSON.stringify({ models: exported.models }),
    })).json()
    assert.equal(imp.imported, 1)
    assert.equal(imp.skipped, 2)
    const afterImp = await (await fetch(`${base}/api/ai-model/models/saved`, { headers: admin })).json()
    assert.equal(afterImp.models.length, 3)
    const impAgain = await (await fetch(`${base}/api/ai-model/models/import`, {
      method: 'POST', headers: admin, body: JSON.stringify({ models: exported.models }),
    })).json()
    assert.equal(impAgain.imported, 0)
    assert.equal(impAgain.skipped, 3)
    assert.equal((await fetch(`${base}/api/ai-model/models/import`, {
      method: 'POST', headers: admin, body: JSON.stringify({ nope: true }),
    })).status, 400)
    db.close()
  } finally {
    server.close(); upstream.server.close()
  }
})
