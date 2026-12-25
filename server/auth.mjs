// 鉴权与限流：管理端会话、对外中心密钥、滑动窗口限流。
import { hashKey, safeEqual, verifyPassword, generateClientKey } from './db.mjs'
import { getClientIp } from './ipWhitelist.mjs'

/** 滑动窗口限流器：check(key) 返回 { ok, remaining, retryAfterSec } */
export function createRateLimiter({ windowMs = 60_000, max = 60 } = {}) {
  const hits = new Map()
  const sweep = () => {
    const now = Date.now()
    for (const [k, arr] of hits) {
      const kept = arr.filter(t => now - t < windowMs)
      if (kept.length) hits.set(k, kept)
      else hits.delete(k)
    }
  }
  setInterval(sweep, Math.max(30_000, windowMs)).unref?.()

  return {
    check(key, cost = 1) {
      const now = Date.now()
      const arr = (hits.get(key) || []).filter(t => now - t < windowMs)
      if (arr.length + cost > max) {
        hits.set(key, arr)
        const oldest = arr[0] || now
        return { ok: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000)) }
      }
      for (let i = 0; i < cost; i += 1) arr.push(now)
      hits.set(key, arr)
      return { ok: true, remaining: max - arr.length, retryAfterSec: 0 }
    },
    reset(key) { hits.delete(key) },
  }
}

export function createAdminAuth({ adminPasswordHash, sessionTtlMs = 12 * 3600 * 1000 }) {
  const sessions = new Map() // token -> { createdAt, expiresAt, ip }
  const loginLimiter = createRateLimiter({ windowMs: 15 * 60_000, max: 8 })
  let hash = adminPasswordHash || ''

  function sweep() {
    const now = Date.now()
    for (const [token, s] of sessions) if (s.expiresAt <= now) sessions.delete(token)
  }
  setInterval(sweep, 5 * 60_000).unref?.()

  return {
    setPasswordHash(next) { hash = next },
    /** 登录成功返回 token；失败抛错（带是否被限流） */
    login(password, ip = '') {
      const limit = loginLimiter.check(ip || 'unknown')
      if (!limit.ok) {
        const err = new Error(`登录尝试过于频繁，请 ${limit.retryAfterSec} 秒后再试`)
        err.status = 429
        throw err
      }
      if (!verifyPassword(password, hash)) {
        const err = new Error('密码不正确')
        err.status = 401
        throw err
      }
      loginLimiter.reset(ip || 'unknown')
      const token = generateClientKey().raw
      const now = Date.now()
      sessions.set(token, { createdAt: now, expiresAt: now + sessionTtlMs, ip })
      return { token, expiresAt: new Date(now + sessionTtlMs).toISOString() }
    },
    logout(token) { sessions.delete(token) },
    verify(token) {
      if (!token) return null
      const s = sessions.get(token)
      if (!s) return null
      if (s.expiresAt <= Date.now()) { sessions.delete(token); return null }
      // 滑动续期：活跃使用不中断
      s.expiresAt = Date.now() + sessionTtlMs
      return s
    },
    /** Express 中间件 */
    middleware(req, res, next) {
      const provided = String(req.headers['x-admin-token'] || '')
        || String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim()
      if (!provided) return res.status(401).json({ message: '管理端未登录' })
      const session = sessions.get(provided)
      if (!session || session.expiresAt <= Date.now()) {
        sessions.delete(provided)
        return res.status(401).json({ message: '登录已过期，请重新登录' })
      }
      session.expiresAt = Date.now() + sessionTtlMs
      req.adminSession = session
      next()
    },
    sessionCount() { sweep(); return sessions.size },
  }
}

/** 对外中心密钥鉴权：ak_xxx → client_keys；支持 scope / 过期 / 每密钥限流 */
export function createClientAuth(store, { rateLimitPerMin = 120 } = {}) {
  const limiter = createRateLimiter({ windowMs: 60_000, max: rateLimitPerMin })

  function extractKey(req) {
    const header = String(req.headers.authorization || '')
    if (/^Bearer\s+/i.test(header)) return header.replace(/^Bearer\s+/i, '').trim()
    return String(req.headers['x-api-key'] || '').trim()
  }

  function requireScope(scope) {
    return (req, res, next) => {
      const raw = extractKey(req)
      if (!raw) {
        return res.status(401).json({ error: { message: '缺少中心 API Key（Authorization: Bearer ak_...）', type: 'authentication_error' } })
      }
      const row = store.findKeyByRaw(raw)
      if (!row || !row.enabled) {
        return res.status(401).json({ error: { message: '中心 API Key 无效或已禁用', type: 'authentication_error' } })
      }
      if (row.expires_at && row.expires_at <= new Date().toISOString()) {
        return res.status(401).json({ error: { message: '中心 API Key 已过期', type: 'authentication_error' } })
      }
      const scopes = String(row.scopes || '').split(',').map(s => s.trim()).filter(Boolean)
      if (scope && !scopes.includes(scope) && !scopes.includes('*')) {
        return res.status(403).json({ error: { message: `该密钥缺少 ${scope} 权限`, type: 'permission_error' } })
      }
      const limit = limiter.check(row.id)
      res.setHeader('X-RateLimit-Limit', String(rateLimitPerMin))
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit.remaining)))
      if (!limit.ok) {
        res.setHeader('Retry-After', String(limit.retryAfterSec))
        return res.status(429).json({ error: { message: `请求过于频繁，请 ${limit.retryAfterSec} 秒后再试`, type: 'rate_limit_error' } })
      }
      // 减少写盘：last_used 每分钟最多更新一次
      const nowMs = Date.now()
      const last = row.last_used_at ? Date.parse(row.last_used_at) : 0
      if (!last || nowMs - last > 60_000) {
        store.touchKey(row.id, new Date(nowMs).toISOString(), getClientIp(req))
      }
      req.client = row
      next()
    }
  }

  return { requireScope, limiter }
}

export { hashKey }
