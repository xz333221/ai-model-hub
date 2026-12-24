// SQLite 数据层：模型 / 供应商凭据 / 中心 API 密钥 / 调用日志。
// 用 Node.js 内置 node:sqlite（零原生编译依赖），库文件默认在 data/hub.sqlite。
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, randomUUID, createHash, scryptSync, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

export function hashKey(raw) {
  return createHash('sha256').update(String(raw)).digest('hex')
}

export function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  return `${salt}:${scryptSync(String(password), salt, 64).toString('hex')}`
}

export function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !stored.includes(':')) return false
  const [salt, hex] = stored.split(':')
  try {
    const a = scryptSync(String(password), salt, 64)
    const b = Buffer.from(hex, 'hex')
    return a.length === b.length && timingSafeEqual(a, b)
  } catch {
    return false
  }
}

export function openDb(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS models (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      endpoint TEXT NOT NULL,
      model TEXT NOT NULL,
      api_key TEXT NOT NULL DEFAULT '',
      access_key_id TEXT DEFAULT '',
      secret_access_key TEXT DEFAULT '',
      plan_name TEXT DEFAULT '',
      tags TEXT DEFAULT '[]',
      is_default INTEGER NOT NULL DEFAULT 0,
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      last_ok INTEGER NOT NULL DEFAULT 0,
      last_latency_ms INTEGER,
      last_error TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_keys (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      key_hash TEXT NOT NULL UNIQUE,
      key_prefix TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      allow_models TEXT DEFAULT '*',
      created_at TEXT NOT NULL,
      last_used_at TEXT,
      last_used_ip TEXT
    );

    CREATE TABLE IF NOT EXISTS call_logs (
      id TEXT PRIMARY KEY,
      client_key_id TEXT,
      client_key_name TEXT,
      model_id TEXT,
      model_name TEXT,
      endpoint TEXT,
      status INTEGER,
      latency_ms INTEGER,
      prompt_tokens INTEGER,
      completion_tokens INTEGER,
      error TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_call_logs_created_at ON call_logs(created_at DESC);

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ip_whitelist (
      id TEXT PRIMARY KEY,
      rule TEXT NOT NULL UNIQUE,
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
  `)
  return db
}

export function newId(prefix = 'mdl') {
  return `${prefix}-${randomUUID().slice(0, 12)}`
}

export function generateClientKey() {
  const raw = `ak_${randomBytes(24).toString('hex')}`
  return { raw, hash: hashKey(raw), prefix: raw.slice(0, 10) }
}

/** 从数据库行转成对外模型对象（明文 Key 仅内部使用，永不出现在 API 响应里） */
export function modelFromRow(row) {
  if (!row) return null
  let tags = []
  try { tags = JSON.parse(row.tags || '[]') } catch { tags = [] }
  return {
    id: row.id,
    name: row.name,
    endpoint: row.endpoint,
    model: row.model,
    apiKeyMasked: maskKey(row.api_key),
    hasAkSk: Boolean(row.access_key_id && row.secret_access_key),
    planName: row.plan_name || '',
    tags,
    isDefault: Boolean(row.is_default),
    enabled: Boolean(row.enabled),
    sortOrder: row.sort_order,
    lastOk: Boolean(row.last_ok),
    lastLatencyMs: row.last_latency_ms ?? null,
    lastError: row.last_error || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function maskKey(key) {
  const k = String(key || '')
  if (!k) return ''
  if (k.length <= 10) return '****'
  return `${k.slice(0, 6)}****${k.slice(-4)}`
}
