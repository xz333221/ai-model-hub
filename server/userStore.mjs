// 多用户、邀请码、登录态与「我的 AI 设备」数据访问层。
// 所有表在 db.mjs 的 SCHEMA 里 CREATE TABLE IF NOT EXISTS，重启后数据与登录态都在。
import { randomBytes, randomInt } from 'node:crypto'
import { hashKey, hashPassword, verifyPassword, newId, transaction } from './db.mjs'

const now = () => new Date().toISOString()

// 易读码字符表：去掉容易混淆的 0 / O / 1 / I
const READABLE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const USER_SESSION_TTL_MS = 30 * 24 * 3600 * 1000
const BIND_CODE_TTL_MS = 10 * 60 * 1000
const INVITE_DEFAULT_TTL_MS = 30 * 24 * 3600 * 1000

export function generateReadableCode(length = 8) {
  let out = ''
  for (let i = 0; i < length; i += 1) out += READABLE_ALPHABET[randomInt(0, READABLE_ALPHABET.length)]
  return out
}

export function normalizeCode(input) {
  return String(input || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
}

function httpError(message, status = 400) {
  const err = new Error(message)
  err.status = status
  return err
}

function userFromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    account: row.account,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at || '',
  }
}

function inviteFromRow(row, ts = Date.now()) {
  if (!row) return null
  const used = Boolean(row.used_at)
  const expired = Boolean(row.expires_at) && Date.parse(row.expires_at) <= ts
  return {
    code: row.code,
    note: row.note || '',
    createdAt: row.created_at,
    expiresAt: row.expires_at || '',
    usedAt: row.used_at || '',
    usedBy: row.used_by || '',
    status: used ? 'used' : expired ? 'expired' : 'unused',
  }
}

function deviceFromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    platform: row.platform || '',
    version: row.version || '',
    hostname: row.hostname || '',
    createdAt: row.created_at,
    lastSeenAt: row.last_seen_at || '',
  }
}

export function createUserStore(db) {
  // ───────────── 邀请码 ─────────────
  function listInvites() {
    const ts = Date.now()
    return db.prepare('SELECT * FROM invites ORDER BY created_at DESC').all().map(r => inviteFromRow(r, ts))
  }

  function createInvite({ note = '', expiresAt = '' } = {}) {
    const ts = now()
    let code = ''
    for (let i = 0; i < 20; i += 1) {
      code = generateReadableCode(8)
      if (!db.prepare('SELECT code FROM invites WHERE code = ?').get(code)) break
      code = ''
    }
    if (!code) throw httpError('生成邀请码失败，请重试', 500)
    let expires = String(expiresAt || '').trim()
    if (expires) {
      const t = Date.parse(expires)
      if (Number.isNaN(t)) throw httpError('过期时间格式不正确')
      expires = new Date(t).toISOString()
    } else {
      expires = new Date(Date.now() + INVITE_DEFAULT_TTL_MS).toISOString()
    }
    db.prepare('INSERT INTO invites (code, note, created_at, expires_at) VALUES (?, ?, ?, ?)')
      .run(code, String(note || '').trim().slice(0, 120), ts, expires)
    return inviteFromRow(db.prepare('SELECT * FROM invites WHERE code = ?').get(code))
  }

  function deleteInvite(code) {
    const c = normalizeCode(code)
    const res = db.prepare('DELETE FROM invites WHERE code = ?').run(c)
    return Number(res.changes) > 0
  }

  function checkInvite(rawCode) {
    const code = normalizeCode(rawCode)
    if (!code) throw httpError('请填写邀请码')
    const row = db.prepare('SELECT * FROM invites WHERE code = ?').get(code)
    if (!row) throw httpError('邀请码无效')
    if (row.used_at) throw httpError('邀请码已被使用')
    if (row.expires_at && Date.parse(row.expires_at) <= Date.now()) throw httpError('邀请码已过期')
    return row
  }

  // ───────────── 用户注册 / 登录 ─────────────
  function validateAccount(raw) {
    const account = String(raw || '').trim().toLowerCase()
    if (!account) throw httpError('请填写账号')
    if (account.length < 3 || account.length > 32) throw httpError('账号长度需为 3-32 位')
    if (!/^[a-z0-9_.@-]+$/.test(account)) throw httpError('账号只能包含字母、数字、_ . @ -')
    return account
  }

  function validatePassword(raw) {
    const password = String(raw || '')
    if (password.length < 6) throw httpError('密码至少 6 位')
    if (password.length > 128) throw httpError('密码过长')
    return password
  }

  function getUserById(id) {
    return userFromRow(db.prepare('SELECT * FROM users WHERE id = ?').get(id))
  }

  function registerUser({ account: rawAccount, password: rawPassword, inviteCode }) {
    const account = validateAccount(rawAccount)
    const password = validatePassword(rawPassword)
    if (!normalizeCode(inviteCode)) throw httpError('请填写邀请码')

    return transaction(db, () => {
      const invite = checkInvite(inviteCode)
      if (db.prepare('SELECT id FROM users WHERE account = ?').get(account)) {
        throw httpError('该账号已注册', 409)
      }
      const id = newId('u')
      const ts = now()
      db.prepare('INSERT INTO users (id, account, password_hash, created_at, last_login_at) VALUES (?, ?, ?, ?, ?)')
        .run(id, account, hashPassword(password), ts, ts)
      db.prepare('UPDATE invites SET used_at = ?, used_by = ? WHERE code = ?').run(ts, id, invite.code)
      return getUserById(id)
    })
  }

  function verifyUser(account, password) {
    const acc = String(account || '').trim().toLowerCase()
    if (!acc) return null
    const row = db.prepare('SELECT * FROM users WHERE account = ?').get(acc)
    if (!row) return null
    if (!verifyPassword(String(password || ''), row.password_hash)) return null
    db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now(), row.id)
    return userFromRow(row)
  }

  // ───────────── 用户登录态（落库，TTL 30 天，滑动续期）─────────────
  function createUserSession(userId, ip = '') {
    const token = `us_${randomBytes(24).toString('hex')}`
    const ts = Date.now()
    const expiresAt = new Date(ts + USER_SESSION_TTL_MS).toISOString()
    db.prepare('INSERT INTO user_sessions (token_hash, user_id, created_at, expires_at, ip) VALUES (?, ?, ?, ?, ?)')
      .run(hashKey(token), userId, new Date(ts).toISOString(), expiresAt, String(ip || ''))
    // 顺手清理过期会话
    db.prepare('DELETE FROM user_sessions WHERE expires_at <= ?').run(new Date(ts).toISOString())
    return { token, expiresAt }
  }

  function getUserSession(token) {
    if (!token) return null
    const tokenHash = hashKey(token)
    const row = db.prepare('SELECT * FROM user_sessions WHERE token_hash = ?').get(tokenHash)
    if (!row) return null
    const expiresMs = Date.parse(row.expires_at)
    if (!(expiresMs > Date.now())) {
      db.prepare('DELETE FROM user_sessions WHERE token_hash = ?').run(tokenHash)
      return null
    }
    // 滑动续期：剩余不足 29 天时延长到 30 天（最多每天写一次库）
    let expiresAt = row.expires_at
    if (expiresMs - Date.now() < USER_SESSION_TTL_MS - 24 * 3600 * 1000) {
      expiresAt = new Date(Date.now() + USER_SESSION_TTL_MS).toISOString()
      db.prepare('UPDATE user_sessions SET expires_at = ? WHERE token_hash = ?').run(expiresAt, tokenHash)
    }
    const user = getUserById(row.user_id)
    if (!user) {
      db.prepare('DELETE FROM user_sessions WHERE token_hash = ?').run(tokenHash)
      return null
    }
    return { user, tokenHash, expiresAt, createdAt: row.created_at }
  }

  function deleteUserSession(token) {
    if (!token) return
    db.prepare('DELETE FROM user_sessions WHERE token_hash = ?').run(hashKey(token))
  }

  // ───────────── 一次性设备绑定码 ─────────────
  function createBindCode(userId) {
    const ts = Date.now()
    // 清理已过期的旧码
    db.prepare('DELETE FROM bind_codes WHERE expires_at <= ?').run(new Date(ts).toISOString())
    let code = ''
    for (let i = 0; i < 20; i += 1) {
      code = generateReadableCode(8)
      if (!db.prepare('SELECT code FROM bind_codes WHERE code = ?').get(code)) break
      code = ''
    }
    if (!code) throw httpError('生成绑定码失败，请重试', 500)
    const expiresAt = new Date(ts + BIND_CODE_TTL_MS).toISOString()
    db.prepare('INSERT INTO bind_codes (code, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
      .run(code, userId, new Date(ts).toISOString(), expiresAt)
    return { code, expiresAt }
  }

  function bindDevice({ code: rawCode, name: rawName, platform, version, hostname }) {
    const code = normalizeCode(rawCode)
    if (!code) throw httpError('请填写绑定码')
    const deviceToken = `dt_${randomBytes(24).toString('hex')}`
    const deviceId = newId('dev')
    const ts = now()
    return transaction(db, () => {
      const row = db.prepare('SELECT * FROM bind_codes WHERE code = ?').get(code)
      if (!row) throw httpError('绑定码无效')
      if (row.used_at) throw httpError('绑定码已被使用')
      if (Date.parse(row.expires_at) <= Date.now()) throw httpError('绑定码已过期')
      const name = String(rawName || '').trim().slice(0, 64) || '我的电脑'
      const plat = String(platform || '').trim().slice(0, 32)
      const ver = String(version || '').trim().slice(0, 32)
      const host = String(hostname || '').trim().slice(0, 128)
      db.prepare(`INSERT INTO devices (id, user_id, name, platform, version, hostname, device_token_hash, created_at, last_seen_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, '')`).run(deviceId, row.user_id, name, plat, ver, host, hashKey(deviceToken), ts)
      db.prepare('UPDATE bind_codes SET used_at = ? WHERE code = ?').run(ts, code)
      const device = deviceFromRow(db.prepare('SELECT * FROM devices WHERE id = ?').get(deviceId))
      return { device, deviceToken }
    })
  }

  // ───────────── 设备 ─────────────
  function findDeviceByToken(token) {
    const raw = String(token || '').trim()
    if (!raw) return null
    const row = db.prepare('SELECT * FROM devices WHERE device_token_hash = ?').get(hashKey(raw))
    if (!row) return null
    return { ...deviceFromRow(row), userId: row.user_id }
  }

  function listDevices(userId) {
    return db.prepare('SELECT * FROM devices WHERE user_id = ? ORDER BY created_at ASC').all(userId).map(deviceFromRow)
  }

  function getDevice(userId, id) {
    return deviceFromRow(db.prepare('SELECT * FROM devices WHERE id = ? AND user_id = ?').get(String(id), userId))
  }

  function getDeviceById(id) {
    return deviceFromRow(db.prepare('SELECT * FROM devices WHERE id = ?').get(String(id)))
  }

  function renameDevice(userId, id, name) {
    const next = String(name || '').trim().slice(0, 64)
    if (!next) throw httpError('设备名称不能为空')
    const res = db.prepare('UPDATE devices SET name = ? WHERE id = ? AND user_id = ?').run(next, String(id), userId)
    if (!Number(res.changes)) return null
    return getDevice(userId, id)
  }

  function deleteDevice(userId, id) {
    const res = db.prepare('DELETE FROM devices WHERE id = ? AND user_id = ?').run(String(id), userId)
    return Number(res.changes) > 0
  }

  function updateDeviceMeta(id, meta = {}) {
    const row = db.prepare('SELECT * FROM devices WHERE id = ?').get(String(id))
    if (!row) return
    const name = meta.name != null ? String(meta.name).trim().slice(0, 64) : ''
    const platform = meta.platform != null ? String(meta.platform).trim().slice(0, 32) : ''
    const version = meta.version != null ? String(meta.version).trim().slice(0, 32) : ''
    const hostname = meta.hostname != null ? String(meta.hostname).trim().slice(0, 128) : ''
    db.prepare(`UPDATE devices SET
      name = CASE WHEN ? != '' THEN ? ELSE name END,
      platform = CASE WHEN ? != '' THEN ? ELSE platform END,
      version = CASE WHEN ? != '' THEN ? ELSE version END,
      hostname = CASE WHEN ? != '' THEN ? ELSE hostname END
      WHERE id = ?`).run(name, name, platform, platform, version, version, hostname, hostname, String(id))
  }

  function touchDevice(id, at = now()) {
    db.prepare('UPDATE devices SET last_seen_at = ? WHERE id = ?').run(at, String(id))
  }

  return {
    listInvites, createInvite, deleteInvite, checkInvite,
    registerUser, verifyUser, getUserById,
    createUserSession, getUserSession, deleteUserSession,
    createBindCode, bindDevice,
    findDeviceByToken, listDevices, getDevice, getDeviceById, renameDevice, deleteDevice,
    updateDeviceMeta, touchDevice,
  }
}

export const USER_SESSION_TTL = USER_SESSION_TTL_MS
export const BIND_CODE_TTL = BIND_CODE_TTL_MS
