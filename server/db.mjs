// SQLite 数据层：模型 / 套餐(Token Plan) / 中心密钥 / 调用日志 / 探测历史 / 设置。
// 用 Node.js 内置 node:sqlite（零原生编译依赖），库文件默认在 data/hub.sqlite。
// 表结构变更走 migrate()：只加列/加表，绝不删数据。
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, randomUUID, createHash, scryptSync, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

// ───────────────────────── 基础工具 ─────────────────────────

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

/** 常量时间比较两个字符串（长度不同直接 false，避免 timingSafeEqual 抛错） */
export function safeEqual(a, b) {
  const x = Buffer.from(String(a || ''))
  const y = Buffer.from(String(b || ''))
  if (x.length !== y.length) return false
  return timingSafeEqual(x, y)
}

export function newId(prefix = 'id') {
  return `${prefix}-${randomUUID().slice(0, 12)}`
}

export function generateClientKey() {
  const raw = `ak_${randomBytes(24).toString('hex')}`
  return { raw, hash: hashKey(raw), prefix: raw.slice(0, 10) }
}

export function maskKey(key) {
  const k = String(key || '')
  if (!k) return ''
  if (k.length <= 10) return '****'
  return `${k.slice(0, 6)}****${k.slice(-4)}`
}

// ───────────────────────── 表结构 ─────────────────────────

const SCHEMA = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    provider TEXT DEFAULT '',
    endpoint TEXT DEFAULT '',
    kind TEXT DEFAULT 'token-plan',
    quota TEXT DEFAULT '',
    price TEXT DEFAULT '',
    renews_at TEXT DEFAULT '',
    expires_at TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS models (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    model TEXT NOT NULL,
    api_key TEXT NOT NULL DEFAULT '',
    access_key_id TEXT DEFAULT '',
    secret_access_key TEXT DEFAULT '',
    plan_id TEXT DEFAULT '',
    plan_name TEXT DEFAULT '',
    tags TEXT DEFAULT '[]',
    notes TEXT DEFAULT '',
    is_default INTEGER NOT NULL DEFAULT 0,
    enabled INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    last_ok INTEGER NOT NULL DEFAULT 0,
    last_latency_ms INTEGER,
    last_error TEXT DEFAULT '',
    last_checked_at TEXT DEFAULT '',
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
    scopes TEXT DEFAULT 'models:read,chat:invoke',
    note TEXT DEFAULT '',
    expires_at TEXT DEFAULT '',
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
    stream INTEGER DEFAULT 0,
    source_ip TEXT DEFAULT '',
    error TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_call_logs_created_at ON call_logs(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_call_logs_key ON call_logs(client_key_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_call_logs_model ON call_logs(model_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS probe_logs (
    id TEXT PRIMARY KEY,
    model_id TEXT NOT NULL,
    ok INTEGER NOT NULL,
    latency_ms INTEGER,
    error TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_probe_logs_model ON probe_logs(model_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS ip_whitelist (
    id TEXT PRIMARY KEY,
    rule TEXT NOT NULL UNIQUE,
    note TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  -- 多用户 / 邀请码 / 用户登录态（落库，重启不掉）
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    account TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    last_login_at TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS invites (
    code TEXT PRIMARY KEY,
    note TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    expires_at TEXT DEFAULT '',
    used_at TEXT DEFAULT '',
    used_by TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS user_sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    ip TEXT DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id);

  -- 「我的 AI 设备」：设备与一次性绑定码
  CREATE TABLE IF NOT EXISTS devices (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    platform TEXT DEFAULT '',
    version TEXT DEFAULT '',
    hostname TEXT DEFAULT '',
    device_token_hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    last_seen_at TEXT DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS idx_devices_user ON devices(user_id);

  CREATE TABLE IF NOT EXISTS bind_codes (
    code TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used_at TEXT DEFAULT ''
  );
`

/** 给已存在的表补列（老库平滑升级用） */
function addColumnIfMissing(db, table, column, ddl) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name)
  if (!cols.includes(column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`)
}

function migrate(db) {
  addColumnIfMissing(db, 'models', 'plan_id', "TEXT DEFAULT ''")
  addColumnIfMissing(db, 'models', 'notes', "TEXT DEFAULT ''")
  addColumnIfMissing(db, 'models', 'last_checked_at', "TEXT DEFAULT ''")
  addColumnIfMissing(db, 'client_keys', 'scopes', "TEXT DEFAULT 'models:read,chat:invoke'")
  addColumnIfMissing(db, 'client_keys', 'note', "TEXT DEFAULT ''")
  addColumnIfMissing(db, 'client_keys', 'expires_at', "TEXT DEFAULT ''")
  addColumnIfMissing(db, 'call_logs', 'stream', 'INTEGER DEFAULT 0')
  addColumnIfMissing(db, 'call_logs', 'source_ip', "TEXT DEFAULT ''")
}

export function openDb(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec(SCHEMA)
  migrate(db)
  return db
}

/** node:sqlite 没有 db.transaction()，这里用 BEGIN/COMMIT 包一层 */
export function transaction(db, fn) {
  db.exec('BEGIN')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (err) {
    try { db.exec('ROLLBACK') } catch { /* ignore */ }
    throw err
  }
}

// ───────────────────────── 行 → 对象 ─────────────────────────

function parseTags(raw) {
  try {
    const v = JSON.parse(raw || '[]')
    return Array.isArray(v) ? v.map(String) : []
  } catch {
    return []
  }
}

/** 对外模型对象：明文 Key 只在内部流转，这里只给脱敏值 */
export function modelFromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    endpoint: row.endpoint,
    model: row.model,
    apiKeyMasked: maskKey(row.api_key),
    hasKey: Boolean(row.api_key),
    hasAkSk: Boolean(row.access_key_id && row.secret_access_key),
    planId: row.plan_id || '',
    planName: row.plan_name || '',
    tags: parseTags(row.tags),
    notes: row.notes || '',
    isDefault: Boolean(row.is_default),
    enabled: Boolean(row.enabled),
    sortOrder: row.sort_order,
    lastOk: Boolean(row.last_ok),
    lastLatencyMs: row.last_latency_ms ?? null,
    lastError: row.last_error || '',
    lastCheckedAt: row.last_checked_at || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function planFromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    provider: row.provider || '',
    endpoint: row.endpoint || '',
    kind: row.kind || 'token-plan',
    quota: row.quota || '',
    price: row.price || '',
    renewsAt: row.renews_at || '',
    expiresAt: row.expires_at || '',
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function keyFromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    prefix: row.key_prefix,
    enabled: Boolean(row.enabled),
    allowModels: row.allow_models || '*',
    scopes: (row.scopes || 'models:read,chat:invoke').split(',').map(s => s.trim()).filter(Boolean),
    note: row.note || '',
    expiresAt: row.expires_at || '',
    createdAt: row.created_at,
    lastUsedAt: row.last_used_at || '',
    lastUsedIp: row.last_used_ip || '',
  }
}

export function logFromRow(row) {
  if (!row) return null
  return {
    id: row.id,
    clientKeyId: row.client_key_id || '',
    clientKeyName: row.client_key_name || '',
    modelId: row.model_id || '',
    modelName: row.model_name || '',
    endpoint: row.endpoint || '',
    status: row.status ?? 0,
    latencyMs: row.latency_ms ?? null,
    promptTokens: row.prompt_tokens || 0,
    completionTokens: row.completion_tokens || 0,
    stream: Boolean(row.stream),
    sourceIp: row.source_ip || '',
    error: row.error || '',
    createdAt: row.created_at,
  }
}
