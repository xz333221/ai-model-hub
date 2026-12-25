// README / 对外 API 约定的契约测试：不依赖数据库内部实现，验证公开面。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApp } from '../server/index.mjs'
import { hashPassword } from '../server/db.mjs'

test('README 约定：/health 公开、/v1 需中心密钥、管理端需登录', async () => {
  const { app, db } = createApp({
    dbPath: ':memory:',
    adminPasswordHash: hashPassword('pw-123456'),
    zenConfigPath: 'C:/nonexistent/zen.json',
  })
  const server = app.listen(0)
  await once(server, 'listening')
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    // /health 不需要密钥
    const health = await (await fetch(`${base}/health`)).json()
    assert.equal(health.ok, true)

    // /v1 不带密钥 401
    assert.equal((await fetch(`${base}/v1/models`)).status, 401)
    // 管理端不带 token 401
    assert.equal((await fetch(`${base}/api/overview`)).status, 401)

    // 登录后可以拿到 overview 结构
    const login = await (await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'pw-123456' }),
    })).json()
    const ov = await (await fetch(`${base}/api/overview`, { headers: { 'x-admin-token': login.token } })).json()
    for (const k of ['models', 'keys', 'plans', 'day', 'week', 'daily', 'topModels', 'failingModels', 'expiringPlans']) {
      assert.ok(k in ov, `overview 缺少字段 ${k}`)
    }

    // 静态前端入口可访问
    const html = await (await fetch(`${base}/`)).text()
    assert.match(html, /AI Model Hub/)
  } finally {
    server.close()
    db.close()
  }
})
