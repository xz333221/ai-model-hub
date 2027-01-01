// 用户端 API：「我的 AI」多用户注册/登录、设备绑定、设备中继转发。
// 全部挂在 /api 下，位于管理端鉴权中间件之前（避免被 adminAuth 拦截）。
import express from 'express'
import { getClientIp } from './ipWhitelist.mjs'
import { createRateLimiter } from './auth.mjs'
import { BIND_CODE_TTL } from './userStore.mjs'

const COOKIE_NAME = 'hub_user_token'
const USER_SESSION_MAX_AGE_SEC = 30 * 24 * 3600

// 聊天附件（图片）：网页端把选中的图片压成 dataURL 随 /chat 传上来，Hub 只做白名单校验
// 后原样透传给设备端（设备端再转成本机 /api/agent/chat 的 images[]）。这里再卡一遍数量与总量 ——
// 前端的限制不可信，而且 base64 比原图大 1.37 倍，超了宁可报错也别把请求丢给设备。
const MAX_CHAT_ATTACHMENTS = 6
const MAX_CHAT_ATTACHMENT_CHARS = 24 * 1024 * 1024 // dataURL 字符串总长上限（约 18MB 原图）
const DATA_URL_RE = /^data:[\w.+-]+\/[\w.+-]+;base64,/i

function normalizeChatAttachments(raw) {
  const list = []
  let total = 0
  let overflow = false
  for (const item of Array.isArray(raw) ? raw : []) {
    if (list.length >= MAX_CHAT_ATTACHMENTS) { overflow = true; break }
    const dataUrl = typeof item?.dataUrl === 'string' ? item.dataUrl : ''
    if (!DATA_URL_RE.test(dataUrl)) continue
    total += dataUrl.length
    if (total > MAX_CHAT_ATTACHMENT_CHARS) { overflow = true; break }
    list.push({
      name: String(item?.name || 'file').slice(0, 120),
      type: String(item?.type || '').slice(0, 80),
      dataUrl,
    })
  }
  return { list, overflow }
}

function parseCookies(header) {
  const out = {}
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=')
    if (i < 0) continue
    const k = part.slice(0, i).trim()
    if (!k) continue
    try { out[k] = decodeURIComponent(part.slice(i + 1).trim()) } catch { out[k] = part.slice(i + 1).trim() }
  }
  return out
}

function isHttps(req) {
  return Boolean(req.secure) || String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https'
}

function setAuthCookie(req, res, token) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${USER_SESSION_MAX_AGE_SEC}`,
  ]
  if (isHttps(req)) parts.push('Secure')
  res.append('Set-Cookie', parts.join('; '))
}

function clearAuthCookie(req, res) {
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0']
  if (isHttps(req)) parts.push('Secure')
  res.append('Set-Cookie', parts.join('; '))
}

function extractUserToken(req) {
  const cookies = parseCookies(req.headers.cookie)
  if (cookies[COOKIE_NAME]) return cookies[COOKIE_NAME]
  const header = String(req.headers.authorization || '')
  if (/^Bearer\s+/i.test(header)) return header.replace(/^Bearer\s+/i, '').trim()
  return ''
}

function rateLimit(limiter, res, key) {
  const r = limiter.check(key || 'unknown')
  if (r.ok) return true
  res.setHeader('Retry-After', String(r.retryAfterSec))
  res.status(429).json({ message: `操作过于频繁，请 ${r.retryAfterSec} 秒后再试` })
  return false
}

export function createUserApi({ userStore, relay, options = {} }) {
  const registerLimiter = createRateLimiter({ windowMs: 15 * 60_000, max: options.registerRateLimit || 8 })
  const loginLimiter = createRateLimiter({ windowMs: 15 * 60_000, max: options.loginRateLimit || 12 })
  const bindLimiter = createRateLimiter({ windowMs: 15 * 60_000, max: options.bindRateLimit || 20 })

  const router = express.Router()

  // ───────────── 用户鉴权中间件 ─────────────
  function requireUser(req, res, next) {
    const token = extractUserToken(req)
    const session = token ? userStore.getUserSession(token) : null
    if (!session) return res.status(401).json({ message: '请先登录' })
    req.user = session.user
    req.userSession = session
    next()
  }

  // ───────────── 注册 / 登录 / 登出 / 当前用户 ─────────────
  router.post('/auth/register', (req, res) => {
    const ip = getClientIp(req)
    if (!rateLimit(registerLimiter, res, ip)) return
    try {
      const user = userStore.registerUser({
        account: req.body?.account,
        password: req.body?.password,
        inviteCode: req.body?.inviteCode,
      })
      const session = userStore.createUserSession(user.id, ip)
      setAuthCookie(req, res, session.token)
      res.status(201).json({ ok: true, user, token: session.token, expiresAt: session.expiresAt })
    } catch (err) {
      res.status(err.status || 400).json({ message: err.message })
    }
  })

  router.post('/auth/login', (req, res) => {
    const ip = getClientIp(req)
    if (!rateLimit(loginLimiter, res, ip)) return
    const user = userStore.verifyUser(req.body?.account, req.body?.password)
    if (!user) return res.status(401).json({ message: '账号或密码不正确' })
    loginLimiter.reset(ip)
    const session = userStore.createUserSession(user.id, ip)
    setAuthCookie(req, res, session.token)
    res.json({ ok: true, user, token: session.token, expiresAt: session.expiresAt })
  })

  router.post('/auth/logout', (req, res) => {
    const token = extractUserToken(req)
    if (token) userStore.deleteUserSession(token)
    clearAuthCookie(req, res)
    res.json({ ok: true })
  })

  router.get('/auth/me', requireUser, (req, res) => {
    res.json({ ok: true, user: req.user, expiresAt: req.userSession.expiresAt })
  })

  // ───────────── 设备绑定 ─────────────
  router.post('/user/devices/bind-code', requireUser, (req, res) => {
    try {
      const r = userStore.createBindCode(req.user.id)
      res.status(201).json({ code: r.code, expiresAt: r.expiresAt, ttlMs: BIND_CODE_TTL })
    } catch (err) {
      res.status(err.status || 500).json({ message: err.message })
    }
  })

  // 设备端凭绑定码换取设备令牌（无需用户登录）
  router.post('/device/bind', (req, res) => {
    const ip = getClientIp(req)
    if (!rateLimit(bindLimiter, res, ip)) return
    try {
      const { device, deviceToken } = userStore.bindDevice({
        code: req.body?.code,
        name: req.body?.name,
        platform: req.body?.platform,
        version: req.body?.version,
        hostname: req.body?.hostname,
      })
      res.status(201).json({ ok: true, deviceId: device.id, deviceToken, device })
    } catch (err) {
      res.status(err.status || 400).json({ message: err.message })
    }
  })

  function deviceView(d) {
    return {
      id: d.id,
      name: d.name,
      platform: d.platform || '',
      version: d.version || '',
      hostname: d.hostname || '',
      online: relay.isOnline(d.id),
      lastSeenAt: d.lastSeenAt || '',
      createdAt: d.createdAt || '',
    }
  }

  router.get('/user/devices', requireUser, (req, res) => {
    res.json({ devices: userStore.listDevices(req.user.id).map(deviceView) })
  })

  router.patch('/user/devices/:id', requireUser, (req, res) => {
    try {
      const d = userStore.renameDevice(req.user.id, req.params.id, req.body?.name)
      if (!d) return res.status(404).json({ message: '设备不存在' })
      res.json({ ok: true, device: deviceView(d) })
    } catch (err) {
      res.status(err.status || 400).json({ message: err.message })
    }
  })

  router.delete('/user/devices/:id', requireUser, (req, res) => {
    const ok = userStore.deleteDevice(req.user.id, req.params.id)
    if (!ok) return res.status(404).json({ message: '设备不存在' })
    relay.disconnect(req.params.id)
    res.json({ ok: true })
  })

  // ───────────── 中继转发（只能操作自己的设备）─────────────
  function ownedDevice(req, res) {
    const device = userStore.getDevice(req.user.id, req.params.id)
    if (!device) {
      res.status(404).json({ message: '设备不存在' })
      return null
    }
    return device
  }

  function relayFail(res, err) {
    if (res.headersSent) return
    res.status(err?.status || 502).json({ message: err?.message || '设备中继失败' })
  }

  async function forward(req, res, method, params) {
    const device = ownedDevice(req, res)
    if (!device) return
    try {
      const data = await relay.request(device.id, method, params, {
        timeoutMs: options.relayTimeoutMs,
      })
      res.json(data ?? {})
    } catch (err) {
      relayFail(res, err)
    }
  }

  router.get('/user/devices/:id/projects', requireUser, (req, res) => {
    forward(req, res, 'projects.list', {})
  })

  router.get('/user/devices/:id/sessions', requireUser, (req, res) => {
    const params = {}
    if (req.query.project) params.project = String(req.query.project)
    if (req.query.q) params.q = String(req.query.q)
    if (req.query.limit) params.limit = Number(req.query.limit) || undefined
    forward(req, res, 'sessions.list', params)
  })

  // 引擎 / 模型选项：设备端 agent.options —— 引擎清单（g ai + 外部 CLI）+ 本机配置的模型列表
  router.get('/user/devices/:id/agent-options', requireUser, (req, res) => {
    forward(req, res, 'agent.options', {})
  })
  router.get('/user/devices/:id/sessions/:sessionId', requireUser, (req, res) => {
    forward(req, res, 'sessions.get', { sessionId: req.params.sessionId })
  })

  router.delete('/user/devices/:id/sessions/:sessionId', requireUser, (req, res) => {
    forward(req, res, 'sessions.delete', { sessionId: req.params.sessionId })
  })

  router.put('/user/devices/:id/sessions/:sessionId', requireUser, (req, res) => {
    const patch = req.body && typeof req.body === 'object' && req.body.patch && typeof req.body.patch === 'object'
      ? req.body.patch
      : (req.body || {})
    forward(req, res, 'sessions.update', { sessionId: req.params.sessionId, patch })
  })

  router.post('/user/devices/:id/chat', requireUser, async (req, res) => {
    const device = ownedDevice(req, res)
    if (!device) return
    const text = String(req.body?.text ?? '').trim()
    // 图片消息可以不写文字（只发一张图），文字消息照旧必须有内容
    const { list: attachments, overflow } = normalizeChatAttachments(req.body?.attachments)
    if (overflow) return res.status(413).json({ message: `附件太大或太多（最多 ${MAX_CHAT_ATTACHMENTS} 张，合计约 18MB），请压缩后再发` })
    if (!text && !attachments.length) return res.status(400).json({ message: '消息内容不能为空' })
    if (!relay.isOnline(device.id)) return res.status(503).json({ message: '设备不在线' })

    const params = { ...(req.body || {}), text }
    if (attachments.length) params.attachments = attachments
    else delete params.attachments
    res.status(200)
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache, no-transform')
    res.setHeader('Connection', 'keep-alive')
    res.setHeader('X-Accel-Buffering', 'no')
    res.flushHeaders?.()

    let finished = false
    const writeData = obj => {
      if (!res.writableEnded) res.write(`data: ${JSON.stringify(obj)}\n\n`)
    }
    const endStream = () => {
      if (finished) return
      finished = true
      if (!res.writableEnded) {
        res.write('data: [DONE]\n\n')
        res.end()
      }
    }

    res.on('close', () => {
      if (finished) return
      finished = true
      // 浏览器断开（或点了停止后中断连接）：通知设备中止生成
      relay.request(device.id, 'abort', { sessionId: params.sessionId || undefined }).catch(() => {})
    })

    try {
      const data = await relay.request(device.id, 'chat', params, {
        timeoutMs: options.chatTimeoutMs || 600_000,
        onStream: event => writeData(event),
      })
      if (!finished) {
        writeData({ type: 'result', data: data ?? null })
        endStream()
      }
    } catch (err) {
      if (!finished) {
        writeData({ type: 'error', message: err?.message || '设备中继失败', status: err?.status || 502 })
        endStream()
      }
    }
  })

  router.post('/user/devices/:id/abort', requireUser, (req, res) => {
    const params = {}
    if (req.body?.sessionId) params.sessionId = String(req.body.sessionId)
    forward(req, res, 'abort', params)
  })

  return router
}
