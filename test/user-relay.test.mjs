// 「我的 AI」多用户、邀请码、设备绑定、WebSocket 中继与转发接口测试。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import WebSocket from 'ws'
import { createApp } from '../server/index.mjs'
import { hashPassword } from '../server/db.mjs'

const ADMIN_PASSWORD = 'admin-pass-123'
const sleep = ms => new Promise(r => setTimeout(r, ms))
async function waitFor(fn, timeoutMs = 3000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    if (await fn()) return true
    await sleep(15)
  }
  throw new Error('waitFor 超时')
}

async function startHub(opts = {}) {
  const hub = createApp({
    dbPath: ':memory:',
    adminPasswordHash: hashPassword(ADMIN_PASSWORD),
    zenConfigPath: 'C:/nonexistent/zen.json',
    ...opts,
  })
  const server = hub.app.listen(0)
  await once(server, 'listening')
  const port = server.address().port
  return { ...hub, server, base: `http://127.0.0.1:${port}`, wsBase: `ws://127.0.0.1:${port}` }
}

async function stopHub(h) {
  h.relay.close()
  h.server.close()
  h.db.close()
}

async function api(base, path, { method = 'GET', token, body, headers = {} } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  return { res, data }
}

async function adminToken(base) {
  const { data } = await api(base, '/api/admin/login', { method: 'POST', body: { password: ADMIN_PASSWORD } })
  return data.token
}

async function createInvite(base, admin, note = 'test') {
  const { data } = await api(base, '/api/invites', { method: 'POST', token: admin, body: { note } })
  return data.invite
}

async function registerUser(base, admin, account = 'alice', password = 'secret123') {
  const invite = await createInvite(base, admin)
  return api(base, '/api/auth/register', {
    method: 'POST', body: { account, password, inviteCode: invite.code },
  })
}

/** 模拟 zen-gitsync 设备端：实现协议方法，可定制各方法行为 */
function connectMockDevice(wsBase, deviceToken, handlers = {}) {
  const ws = new WebSocket(`${wsBase}/ws/device?token=${encodeURIComponent(deviceToken)}`)
  const requests = []
  const state = { closed: false }
  const defaults = {
    ping: () => ({ ts: Date.now() }),
    'projects.list': () => ({ projects: [{ path: '/work/demo', name: 'demo' }, { path: '/work/other', name: 'other' }] }),
    'sessions.list': params => ({ sessions: [{ id: 's1', title: '会话一', projectPath: '/work/demo', updatedAt: new Date().toISOString(), params }] }),
    'sessions.get': params => ({
      session: { id: params.sessionId, title: '会话一', projectPath: '/work/demo' },
      messages: [{ id: 'm1', role: 'user', content: '你好' }, { id: 'm2', role: 'assistant', content: '你好！' }],
    }),
    'sessions.delete': () => ({ ok: true }),
    'sessions.update': params => ({ session: { id: params.sessionId, title: params.patch?.title || '未命名' } }),
    'chat': async (params, reply) => {
      reply.stream({ type: 'delta', text: '你好' })
      reply.stream({ type: 'delta', text: '，世界' })
      return { sessionId: params.sessionId || 'new-session', message: { role: 'assistant', content: '你好，世界' } }
    },
    'abort': () => ({ ok: true }),
  }
  ws.on('open', () => {
    ws.send(JSON.stringify({ type: 'hello', device: { name: 'Mock PC', platform: 'win32', version: '1.0.0', hostname: 'mock-host' } }))
  })
  ws.on('message', async raw => {
    let msg
    try { msg = JSON.parse(String(raw)) } catch { return }
    if (msg.type === 'ping') {
      if (!handlers.ignorePing) ws.send(JSON.stringify({ type: 'pong' }))
      return
    }
    if (msg.type !== 'req') return
    requests.push({ id: msg.id, method: msg.method, params: msg.params })
    const handler = handlers[msg.method] || defaults[msg.method]
    if (handlers.ignoreMethod === msg.method || handlers.noReply) return
    const reply = {
      stream: event => ws.send(JSON.stringify({ type: 'stream', id: msg.id, event })),
      ok: data => ws.send(JSON.stringify({ type: 'res', id: msg.id, ok: true, data })),
      fail: (message, status = 400) => ws.send(JSON.stringify({ type: 'res', id: msg.id, ok: false, error: { message, status } })),
    }
    try {
      if (!handler) return reply.fail(`未知方法 ${msg.method}`, 400)
      const out = await handler(msg.params || {}, reply)
      if (out !== undefined) reply.ok(out)
    } catch (err) {
      reply.fail(err.message, err.status || 500)
    }
  })
  ws.on('close', () => { state.closed = true })
  ws.on('error', () => {})
  const opened = new Promise((resolve, reject) => {
    ws.once('open', resolve)
    ws.once('error', reject)
    ws.once('unexpected-response', (_req, res) => reject(new Error(`unexpected ${res.statusCode}`)))
  })
  return { ws, requests, state, opened, close: () => ws.close() }
}

// ───────────────────────── 1. 注册 / 邀请码 / 登录 ─────────────────────────

test('邀请码、注册、登录、登出、Bearer 与 Cookie 鉴权', async () => {
  const h = await startHub()
  try {
    // 未登录不能管理邀请码
    assert.equal((await api(h.base, '/api/invites')).res.status, 401)
    const admin = await adminToken(h.base)

    // 无邀请码 / 错误邀请码不能注册
    assert.equal((await api(h.base, '/api/auth/register', { method: 'POST', body: { account: 'alice', password: 'secret123' } })).res.status, 400)
    assert.equal((await api(h.base, '/api/auth/register', { method: 'POST', body: { account: 'alice', password: 'secret123', inviteCode: 'NOPE0000' } })).res.status, 400)

    // 管理员生成邀请码（8 位易读，不含 0/O/1/I）
    const invite = await createInvite(h.base, admin, '给 Alice')
    assert.equal(invite.code.length, 8)
    assert.match(invite.code, /^[A-HJ-NP-Z2-9]{8}$/)
    assert.equal(invite.status, 'unused')
    const list = await api(h.base, '/api/invites', { token: admin })
    assert.equal(list.data.invites.length, 1)
    assert.equal(list.data.invites[0].code, invite.code)

    // 账号校验
    assert.equal((await api(h.base, '/api/auth/register', { method: 'POST', body: { account: 'a', password: 'secret123', inviteCode: invite.code } })).res.status, 400)
    assert.equal((await api(h.base, '/api/auth/register', { method: 'POST', body: { account: 'alice', password: '123', inviteCode: invite.code } })).res.status, 400)

    // 注册成功并直接登录（httpOnly cookie + token）
    const reg = await api(h.base, '/api/auth/register', { method: 'POST', body: { account: 'Alice', password: 'secret123', inviteCode: invite.code.toLowerCase() } })
    assert.equal(reg.res.status, 201)
    assert.equal(reg.data.user.account, 'alice')
    assert.ok(reg.data.token.startsWith('us_'))
    const setCookie = reg.res.headers.get('set-cookie') || ''
    assert.match(setCookie, /hub_user_token=us_/)
    assert.match(setCookie, /HttpOnly/i)
    assert.match(setCookie, /Max-Age=2592000/)
    const cookie = setCookie.split(';')[0]

    // 邀请码一次性：重复用 / 重复注册
    assert.equal((await api(h.base, '/api/auth/register', { method: 'POST', body: { account: 'bob', password: 'secret123', inviteCode: invite.code } })).res.status, 400)
    const invite2 = await createInvite(h.base, admin)
    assert.equal((await api(h.base, '/api/auth/register', { method: 'POST', body: { account: 'alice', password: 'secret123', inviteCode: invite2.code } })).res.status, 409)
    const invitesAfter = await api(h.base, '/api/invites', { token: admin })
    assert.equal(invitesAfter.data.invites.find(i => i.code === invite.code).status, 'used')

    // me：cookie / Bearer / 未登录
    assert.equal((await api(h.base, '/api/auth/me', { headers: { Cookie: cookie } })).data.user.account, 'alice')
    assert.equal((await api(h.base, '/api/auth/me', { token: reg.data.token })).data.user.account, 'alice')
    assert.equal((await api(h.base, '/api/auth/me')).res.status, 401)

    // 登录：错密码 / 对密码
    assert.equal((await api(h.base, '/api/auth/login', { method: 'POST', body: { account: 'alice', password: 'wrong' } })).res.status, 401)
    const login = await api(h.base, '/api/auth/login', { method: 'POST', body: { account: 'ALICE', password: 'secret123' } })
    assert.equal(login.res.status, 200)
    assert.ok(login.data.token)

    // 登出后 token 失效
    assert.equal((await api(h.base, '/api/auth/logout', { method: 'POST', token: login.data.token })).res.status, 200)
    assert.equal((await api(h.base, '/api/auth/me', { token: login.data.token })).res.status, 401)

    // 删除邀请码
    const del = await api(h.base, `/api/invites/${invite2.code}`, { method: 'DELETE', token: admin })
    assert.equal(del.res.status, 200)
    assert.equal((await api(h.base, `/api/invites/${invite2.code}`, { method: 'DELETE', token: admin })).res.status, 404)
  } finally {
    await stopHub(h)
  }
})

test('登录态落库：服务重启后仍有效', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hub-user-'))
  const dbPath = join(dir, 'hub.sqlite')
  const h1 = await startHub({ dbPath })
  let token
  try {
    const admin = await adminToken(h1.base)
    const reg = await registerUser(h1.base, admin, 'persist')
    token = reg.data.token
    assert.equal((await api(h1.base, '/api/auth/me', { token })).res.status, 200)
  } finally {
    await stopHub(h1)
  }
  const h2 = await startHub({ dbPath })
  try {
    const me = await api(h2.base, '/api/auth/me', { token })
    assert.equal(me.res.status, 200)
    assert.equal(me.data.user.account, 'persist')
  } finally {
    await stopHub(h2)
    rmSync(dir, { recursive: true, force: true })
  }
})

test('注册与登录按 IP 限流', async () => {
  const h = await startHub({ registerRateLimit: 3, loginRateLimit: 3 })
  try {
    const headers = { 'x-real-ip': '6.6.6.6' }
    let last = 0
    for (let i = 0; i < 5; i += 1) {
      const r = await api(h.base, '/api/auth/register', { method: 'POST', headers, body: { account: `u${i}`, password: 'secret123', inviteCode: 'BADCODE1' } })
      last = r.res.status
    }
    assert.equal(last, 429)
    last = 0
    for (let i = 0; i < 5; i += 1) {
      const r = await api(h.base, '/api/auth/login', { method: 'POST', headers: { 'x-real-ip': '7.7.7.7' }, body: { account: 'nobody', password: 'wrong' } })
      last = r.res.status
    }
    assert.equal(last, 429)
  } finally {
    await stopHub(h)
  }
})

// ───────────────────────── 2. 设备绑定 ─────────────────────────

test('绑定码一次性、设备列表、改名、解绑与归属隔离', async () => {
  const h = await startHub()
  try {
    const admin = await adminToken(h.base)
    const alice = (await registerUser(h.base, admin, 'alice')).data
    const bob = (await registerUser(h.base, admin, 'bob')).data

    // 生成绑定码
    const bc = await api(h.base, '/api/user/devices/bind-code', { method: 'POST', token: alice.token })
    assert.equal(bc.res.status, 201)
    assert.equal(bc.data.code.length, 8)
    assert.match(bc.data.code, /^[A-HJ-NP-Z2-9]{8}$/)
    const ttl = Date.parse(bc.data.expiresAt) - Date.now()
    assert.ok(ttl > 9 * 60_000 && ttl <= 10 * 60_000 + 1000)

    // 错误绑定码
    assert.equal((await api(h.base, '/api/device/bind', { method: 'POST', body: { code: 'WRONG123' } })).res.status, 400)

    // 设备绑定（无需用户登录）
    const bind = await api(h.base, '/api/device/bind', {
      method: 'POST',
      headers: { 'x-real-ip': '8.8.4.4' },
      body: { code: bc.data.code, name: '工作电脑', platform: 'win32', version: '2.1.0', hostname: 'desk-01' },
    })
    assert.equal(bind.res.status, 201)
    assert.ok(bind.data.deviceId)
    assert.ok(bind.data.deviceToken.startsWith('dt_'))
    const deviceId = bind.data.deviceId
    const deviceToken = bind.data.deviceToken

    // 一次性：同码再次绑定失败
    assert.equal((await api(h.base, '/api/device/bind', { method: 'POST', headers: { 'x-real-ip': '8.8.4.5' }, body: { code: bc.data.code } })).res.status, 400)

    // 设备列表
    const list = await api(h.base, '/api/user/devices', { token: alice.token })
    assert.equal(list.data.devices.length, 1)
    assert.equal(list.data.devices[0].id, deviceId)
    assert.equal(list.data.devices[0].name, '工作电脑')
    assert.equal(list.data.devices[0].platform, 'win32')
    assert.equal(list.data.devices[0].online, false)

    // 归属隔离：bob 看不到、改不了、删不了、也转发不了
    assert.equal((await api(h.base, '/api/user/devices', { token: bob.token })).data.devices.length, 0)
    assert.equal((await api(h.base, `/api/user/devices/${deviceId}`, { method: 'PATCH', token: bob.token, body: { name: 'hack' } })).res.status, 404)
    assert.equal((await api(h.base, `/api/user/devices/${deviceId}`, { method: 'DELETE', token: bob.token })).res.status, 404)
    assert.equal((await api(h.base, `/api/user/devices/${deviceId}/projects`, { token: bob.token })).res.status, 404)
    // 未登录
    assert.equal((await api(h.base, '/api/user/devices')).res.status, 401)

    // 改名
    const patch = await api(h.base, `/api/user/devices/${deviceId}`, { method: 'PATCH', token: alice.token, body: { name: '主力台式机' } })
    assert.equal(patch.res.status, 200)
    assert.equal(patch.data.device.name, '主力台式机')

    // 解绑
    assert.equal((await api(h.base, `/api/user/devices/${deviceId}`, { method: 'DELETE', token: alice.token })).res.status, 200)
    assert.equal((await api(h.base, '/api/user/devices', { token: alice.token })).data.devices.length, 0)
    assert.equal((await api(h.base, `/api/user/devices/${deviceId}`, { method: 'DELETE', token: alice.token })).res.status, 404)
  } finally {
    await stopHub(h)
  }
})

test('聊天附件：/my 传 images dataURL → 设备端收到 attachments；纯图片消息放行，超限 413', async () => {
  const h = await startHub()
  try {
    const { user, deviceId, deviceToken } = await setupUserAndDevice(h)
    const mock = connectMockDevice(h.wsBase, deviceToken)
    await mock.opened
    await waitFor(async () => (await api(h.base, '/api/user/devices', { token: user.token })).data.devices[0].online === true)

    const png = 'data:image/png;base64,iVBORw0KGgo='
    const chat = body => fetch(`${h.base}/api/user/devices/${deviceId}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
      body: JSON.stringify(body),
    })

    // 只发图不写字：不再被「消息内容不能为空」拦下，附件原样透传给设备端
    const onlyImage = await chat({ projectPath: '/work/demo', text: '', attachments: [{ name: 'a.png', type: 'image/png', dataUrl: png }] })
    assert.equal(onlyImage.status, 200)
    await onlyImage.text()
    const sent = mock.requests.at(-1)
    assert.equal(sent.method, 'chat')
    assert.equal(sent.params.text, '')
    assert.deepEqual(sent.params.attachments, [{ name: 'a.png', type: 'image/png', dataUrl: png }])

    // 既没文字也没合法附件：照旧 400（非法 dataUrl 被丢掉）
    const empty = await chat({ text: '  ', attachments: [{ name: 'x', dataUrl: 'not-a-data-url' }] })
    assert.equal(empty.status, 400)
    assert.equal((await empty.json()).message, '消息内容不能为空')

    // 数量超限：413，请求不会打到设备端
    const before = mock.requests.length
    const tooMany = await chat({ text: '看图', attachments: Array.from({ length: 7 }, (_, i) => ({ name: `${i}.png`, type: 'image/png', dataUrl: png })) })
    assert.equal(tooMany.status, 413)
    assert.match((await tooMany.json()).message, /附件太大或太多/)
    assert.equal(mock.requests.length, before)

    mock.close()
  } finally {
    await stopHub(h)
  }
})

// ───────────────────────── 3. WS 中继与转发 ─────────────────────────

async function setupUserAndDevice(h, account = 'alice') {
  const admin = await adminToken(h.base)
  const user = (await registerUser(h.base, admin, account)).data
  const bc = await api(h.base, '/api/user/devices/bind-code', { method: 'POST', token: user.token })
  const bind = await api(h.base, '/api/device/bind', {
    method: 'POST',
    body: { code: bc.data.code, name: 'Mock PC', platform: 'win32' },
  })
  return { user, deviceId: bind.data.deviceId, deviceToken: bind.data.deviceToken }
}

test('设备 WebSocket 中继：上线、转发接口、SSE 聊天、离线 503', async () => {
  const h = await startHub()
  try {
    const { user, deviceId, deviceToken } = await setupUserAndDevice(h)

    // 未带有效令牌不能建立 WS
    const bad = new WebSocket(`${h.wsBase}/ws/device?token=dt_invalid`)
    const badErr = await new Promise(resolve => {
      bad.once('unexpected-response', (_req, res) => resolve(res.statusCode))
      bad.once('error', () => resolve('error'))
    })
    assert.equal(badErr, 401)

    // 设备上线（hello 更新元数据）
    const mock = connectMockDevice(h.wsBase, deviceToken)
    await mock.opened
    await waitFor(async () => (await api(h.base, '/api/user/devices', { token: user.token })).data.devices[0].online === true)
    const devices = (await api(h.base, '/api/user/devices', { token: user.token })).data.devices
    assert.equal(devices[0].online, true)
    assert.equal(devices[0].version, '1.0.0')
    assert.equal(devices[0].lastSeenAt.length > 0, true)
    assert.ok(h.relay.isOnline(deviceId))

    // projects
    const projects = await api(h.base, `/api/user/devices/${deviceId}/projects`, { token: user.token })
    assert.equal(projects.res.status, 200)
    assert.equal(projects.data.projects.length, 2)
    assert.equal(projects.data.projects[0].path, '/work/demo')

    // sessions.list（参数透传）
    const sessions = await api(h.base, `/api/user/devices/${deviceId}/sessions?project=${encodeURIComponent('/work/demo')}&q=会话`, { token: user.token })
    assert.equal(sessions.res.status, 200)
    assert.equal(sessions.data.sessions[0].params.q, '会话')
    assert.equal(sessions.data.sessions[0].params.project, '/work/demo')
    assert.equal(mock.requests.at(-1).method, 'sessions.list')

    // sessions.get / update / delete
    const got = await api(h.base, `/api/user/devices/${deviceId}/sessions/s1`, { token: user.token })
    assert.equal(got.data.session.id, 's1')
    assert.equal(got.data.messages.length, 2)
    const updated = await api(h.base, `/api/user/devices/${deviceId}/sessions/s1`, { method: 'PUT', token: user.token, body: { title: '新标题' } })
    assert.equal(updated.data.session.title, '新标题')
    const deleted = await api(h.base, `/api/user/devices/${deviceId}/sessions/s1`, { method: 'DELETE', token: user.token })
    assert.equal(deleted.data.ok, true)

    // SSE 流式聊天
    const chatRes = await fetch(`${h.base}/api/user/devices/${deviceId}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
      body: JSON.stringify({ sessionId: 's1', text: '打个招呼' }),
    })
    assert.equal(chatRes.status, 200)
    assert.match(chatRes.headers.get('content-type') || '', /text\/event-stream/)
    const sseText = await chatRes.text()
    const events = sseText.split('\n\n').filter(Boolean).map(chunk => chunk.replace(/^data:\s*/, ''))
    assert.equal(events.at(-1), '[DONE]')
    const parsed = events.slice(0, -1).map(e => JSON.parse(e))
    const deltas = parsed.filter(e => e.type === 'delta')
    assert.equal(deltas.map(d => d.text).join(''), '你好，世界')
    const result = parsed.find(e => e.type === 'result')
    assert.equal(result.data.sessionId, 's1')
    assert.equal(mock.requests.at(-1).params.text, '打个招呼')

    // abort 接口
    const abort = await api(h.base, `/api/user/devices/${deviceId}/abort`, { method: 'POST', token: user.token, body: { sessionId: 's1' } })
    assert.equal(abort.res.status, 200)
    assert.equal(abort.data.ok, true)

    // 设备断开 → 离线 503
    mock.close()
    await waitFor(async () => (await api(h.base, '/api/user/devices', { token: user.token })).data.devices[0].online === false)
    const offlineChat = await api(h.base, `/api/user/devices/${deviceId}/chat`, { method: 'POST', token: user.token, body: { text: 'hi' } })
    assert.equal(offlineChat.res.status, 503)
    assert.equal(offlineChat.data.message, '设备不在线')
    const offlineProjects = await api(h.base, `/api/user/devices/${deviceId}/projects`, { token: user.token })
    assert.equal(offlineProjects.res.status, 503)
    assert.equal(offlineProjects.data.message, '设备不在线')
  } finally {
    await stopHub(h)
  }
})

test('设备 60s 无响应超时（504）与设备端错误透传', async () => {
  const h = await startHub({ relayTimeoutMs: 150 })
  try {
    const { user, deviceId, deviceToken } = await setupUserAndDevice(h)
    const mock = connectMockDevice(h.wsBase, deviceToken, { ignoreMethod: 'sessions.get' })
    await mock.opened
    await waitFor(() => h.relay.isOnline(deviceId))

    const timedOut = await api(h.base, `/api/user/devices/${deviceId}/sessions/slow`, { token: user.token })
    assert.equal(timedOut.res.status, 504)
    assert.equal(timedOut.data.message, '设备响应超时')
    assert.ok(Number.isFinite(Date.parse(new Date().toISOString())))

    // 设备端返回 ok:false → 透传 status/message
    const realWs = mock.ws
    realWs.removeAllListeners('message')
    realWs.on('message', raw => {
      const msg = JSON.parse(String(raw))
      if (msg.type === 'ping') return realWs.send(JSON.stringify({ type: 'pong' }))
      if (msg.type === 'req') {
        realWs.send(JSON.stringify({ type: 'res', id: msg.id, ok: false, error: { message: '会话不存在', status: 404 } }))
      }
    })
    const failed = await api(h.base, `/api/user/devices/${deviceId}/sessions/missing`, { token: user.token })
    assert.equal(failed.res.status, 404)
    assert.equal(failed.data.message, '会话不存在')

    // 请求挂起时设备断开 → 立即 reject 503
    realWs.removeAllListeners('message')
    realWs.on('message', raw => {
      const msg = JSON.parse(String(raw))
      if (msg.type === 'ping') realWs.send(JSON.stringify({ type: 'pong' }))
    })
    const pending = api(h.base, `/api/user/devices/${deviceId}/sessions/slow2`, { token: user.token })
    await sleep(30)
    mock.close()
    const pendingResult = await pending
    assert.equal(pendingResult.res.status, 503)
  } finally {
    await stopHub(h)
  }
})

test('设备 30s ping / 60s 无 pong 断开，解绑设备会断开在线连接', async () => {
  const h = await startHub({ relayPingIntervalMs: 40, relayPongTimeoutMs: 120 })
  try {
    const { user, deviceId, deviceToken } = await setupUserAndDevice(h)
    const silent = connectMockDevice(h.wsBase, deviceToken, { ignorePing: true })
    await silent.opened
    await waitFor(() => h.relay.isOnline(deviceId))
    assert.equal((await api(h.base, '/api/user/devices', { token: user.token })).data.devices[0].online, true)

    // 不发 pong → 超时断开（标记离线）
    await waitFor(() => !h.relay.isOnline(deviceId), 2000)
    const offline = await api(h.base, `/api/user/devices/${deviceId}/projects`, { token: user.token })
    assert.equal(offline.res.status, 503)

    // 重新连上（会回 pong），解绑后连接被主动断开且令牌失效
    const good = connectMockDevice(h.wsBase, deviceToken)
    await good.opened
    await waitFor(() => h.relay.isOnline(deviceId))
    assert.equal((await api(h.base, `/api/user/devices/${deviceId}/projects`, { token: user.token })).res.status, 200)
    assert.equal((await api(h.base, `/api/user/devices/${deviceId}`, { method: 'DELETE', token: user.token })).res.status, 200)
    await waitFor(() => good.state.closed, 2000)
    assert.equal(h.relay.isOnline(deviceId), false)
  } finally {
    await stopHub(h)
  }
})

test('现有管理端登录与功能不受影响', async () => {
  const h = await startHub()
  try {
    const admin = await adminToken(h.base)
    const ov = await api(h.base, '/api/overview', { token: admin })
    assert.equal(ov.res.status, 200)
    assert.ok('models' in ov.data)
    assert.equal((await api(h.base, '/api/overview')).res.status, 401)
    const health = await api(h.base, '/health')
    assert.equal(health.data.ok, true)
    const html = await (await fetch(`${h.base}/`)).text()
    assert.match(html, /AI Model Hub/)
  } finally {
    await stopHub(h)
  }
})
