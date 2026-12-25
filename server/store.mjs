// Hub 数据访问与业务逻辑：模型 / 套餐 / 中心密钥 / 调用日志 / 探测历史 / 统计 / 同步 / 备份。
import { readFile, writeFile, copyFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import {
  modelFromRow, planFromRow, keyFromRow, logFromRow,
  newId, generateClientKey, maskKey, transaction, hashKey,
} from './db.mjs'

const now = () => new Date().toISOString()

export function createHubStore(db, options = {}) {
  const zenConfigPath = options.zenConfigPath
    || resolve(process.env.USERPROFILE || process.env.HOME || '.', '.zen-gitsync/config.json')

  // ───────────── 设置 ─────────────
  function getSetting(key, fallback = '') {
    return db.prepare('SELECT value FROM settings WHERE key = ?').get(key)?.value ?? fallback
  }
  function setSetting(key, value) {
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
      .run(key, String(value))
  }

  // ───────────── 套餐（Token Plan）─────────────
  function listPlans() {
    return db.prepare('SELECT * FROM plans ORDER BY created_at ASC').all().map(planFromRow)
  }
  function getPlan(id) {
    return planFromRow(db.prepare('SELECT * FROM plans WHERE id = ?').get(id))
  }
  function savePlan(input, existingId = null) {
    const ts = now()
    const existing = existingId ? db.prepare('SELECT * FROM plans WHERE id = ?').get(existingId) : null
    const name = String(input.name ?? existing?.name ?? '').trim()
    if (!name) throw new Error('套餐名称为必填项')
    const id = existing?.id || newId('plan')
    const values = [
      name,
      String(input.provider ?? existing?.provider ?? '').trim(),
      String(input.endpoint ?? existing?.endpoint ?? '').trim().replace(/\/+$/, ''),
      String(input.kind ?? existing?.kind ?? 'token-plan').trim(),
      String(input.quota ?? existing?.quota ?? '').trim(),
      String(input.price ?? existing?.price ?? '').trim(),
      String(input.renewsAt ?? existing?.renews_at ?? '').trim(),
      String(input.expiresAt ?? existing?.expires_at ?? '').trim(),
      String(input.notes ?? existing?.notes ?? '').trim(),
    ]
    if (existing) {
      db.prepare(`UPDATE plans SET name=?, provider=?, endpoint=?, kind=?, quota=?, price=?,
        renews_at=?, expires_at=?, notes=?, updated_at=? WHERE id=?`).run(...values, ts, id)
    } else {
      db.prepare(`INSERT INTO plans (name, provider, endpoint, kind, quota, price, renews_at, expires_at, notes, id, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(...values, id, ts, ts)
    }
    // 同步该套餐下模型的 plan_name 冗余字段（列表/对外接口展示用）
    db.prepare('UPDATE models SET plan_name = ? WHERE plan_id = ?').run(name, id)
    return getPlan(id)
  }
  function deletePlan(id) {
    db.prepare("UPDATE models SET plan_id = '', plan_name = '' WHERE plan_id = ?").run(id)
    db.prepare('DELETE FROM plans WHERE id = ?').run(id)
  }

  // ───────────── 模型 ─────────────
  function listModels({ includeDisabled = true } = {}) {
    const sql = includeDisabled
      ? 'SELECT * FROM models ORDER BY sort_order ASC, created_at ASC'
      : 'SELECT * FROM models WHERE enabled = 1 ORDER BY sort_order ASC, created_at ASC'
    return db.prepare(sql).all().map(modelFromRow)
  }
  function getModelRow(id) {
    return db.prepare('SELECT * FROM models WHERE id = ?').get(String(id))
  }
  function getModel(id) {
    return modelFromRow(getModelRow(id))
  }
  function nextModelId() {
    const n = Number(db.prepare('SELECT MAX(CAST(id AS INTEGER)) AS n FROM models').get().n) || 0
    return String(n + 1)
  }

  function saveModel(input, existingId = null) {
    const ts = now()
    const existing = existingId ? getModelRow(existingId) : null
    // ai-model-form 的 SavedModelList 用 Number(id) 维护状态表，所以模型 ID 用自增数字字符串
    const id = existing?.id || nextModelId()

    const endpoint = String(input.endpoint ?? existing?.endpoint ?? '').trim().replace(/\/+$/, '')
    const model = String(input.model ?? existing?.model ?? '').trim()
    if (!endpoint || !model) throw new Error('endpoint 和 model 为必填项')
    let parsed
    try { parsed = new URL(endpoint) } catch { throw new Error('endpoint 格式不正确') }
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('endpoint 仅支持 http/https')

    const hasNewKey = typeof input.apiKey === 'string' && input.apiKey.trim().length > 0
    const apiKey = hasNewKey ? input.apiKey.trim() : (existing?.api_key || '')
    const name = String(input.name ?? existing?.name ?? model).trim() || model
    const planId = String(input.planId ?? existing?.plan_id ?? '').trim()
    const plan = planId ? db.prepare('SELECT name FROM plans WHERE id = ?').get(planId) : null
    const planName = plan?.name || String(input.planName ?? existing?.plan_name ?? '').trim()
    const tags = Array.isArray(input.tags)
      ? input.tags.map(String).map(t => t.trim()).filter(Boolean)
      : (() => { try { return JSON.parse(existing?.tags || '[]') } catch { return [] } })()
    const notes = String(input.notes ?? existing?.notes ?? '').trim()
    const enabled = input.enabled === undefined ? (existing ? Boolean(existing.enabled) : true) : Boolean(input.enabled)
    const isDefault = input.isDefault === undefined ? Boolean(existing?.is_default) : Boolean(input.isDefault)
    const count = db.prepare('SELECT COUNT(*) AS n FROM models').get().n
    const sortOrder = Number.isFinite(Number(input.sortOrder))
      ? Number(input.sortOrder)
      : (existing?.sort_order ?? count)

    return transaction(db, () => {
      if (isDefault) db.prepare('UPDATE models SET is_default = 0').run()
      if (existing) {
        db.prepare(`UPDATE models SET name=?, endpoint=?, model=?, api_key=?, access_key_id=?, secret_access_key=?,
          plan_id=?, plan_name=?, tags=?, notes=?, is_default=?, enabled=?, sort_order=?, updated_at=?
          WHERE id=?`).run(
          name, endpoint, model, apiKey,
          String(input.accessKeyId ?? existing.access_key_id ?? ''),
          String(input.secretAccessKey ?? existing.secret_access_key ?? ''),
          planId, planName, JSON.stringify(tags), notes,
          isDefault ? 1 : 0, enabled ? 1 : 0, sortOrder, ts, id
        )
      } else {
        db.prepare(`INSERT INTO models (id, name, endpoint, model, api_key, access_key_id, secret_access_key,
          plan_id, plan_name, tags, notes, is_default, enabled, sort_order, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
          id, name, endpoint, model, apiKey,
          String(input.accessKeyId || ''), String(input.secretAccessKey || ''),
          planId, planName, JSON.stringify(tags), notes,
          isDefault || count === 0 ? 1 : 0, enabled ? 1 : 0, sortOrder, ts, ts
        )
      }
      // 至少保留一个默认模型
      if (!db.prepare('SELECT id FROM models WHERE is_default = 1 LIMIT 1').get()) {
        const next = db.prepare('SELECT id FROM models ORDER BY sort_order ASC, created_at ASC LIMIT 1').get()
        if (next) db.prepare('UPDATE models SET is_default = 1 WHERE id = ?').run(next.id)
      }
      return getModel(id)
    })
  }

  function deleteModel(id) {
    const row = getModelRow(id)
    if (!row) return false
    return transaction(db, () => {
      db.prepare('DELETE FROM models WHERE id = ?').run(row.id)
      db.prepare('DELETE FROM probe_logs WHERE model_id = ?').run(row.id)
      if (row.is_default) {
        const next = db.prepare('SELECT id FROM models ORDER BY sort_order ASC, created_at ASC LIMIT 1').get()
        if (next) db.prepare('UPDATE models SET is_default = 1 WHERE id = ?').run(next.id)
      }
      return true
    })
  }

  function setDefault(id) {
    if (!getModelRow(id)) return false
    return transaction(db, () => {
      db.prepare('UPDATE models SET is_default = 0').run()
      db.prepare('UPDATE models SET is_default = 1 WHERE id = ?').run(String(id))
      return true
    })
  }

  function reorder(ids) {
    const all = db.prepare('SELECT id FROM models').all().map(r => String(r.id))
    const wanted = ids.map(String)
    if (wanted.length !== all.length || new Set(wanted).size !== all.length || wanted.some(id => !all.includes(id))) {
      throw new Error('模型列表已变化，请刷新后重试')
    }
    const stmt = db.prepare('UPDATE models SET sort_order = ? WHERE id = ?')
    transaction(db, () => wanted.forEach((id, i) => stmt.run(i, id)))
  }

  /** 按 endpoint 取回该供应商最近保存的明文 Key（添加同供应商新模型时复用） */
  function getProviderCredential(endpoint) {
    const ep = String(endpoint || '').trim().replace(/\/+$/, '')
    const rows = db.prepare('SELECT * FROM models WHERE endpoint = ? AND api_key != ? ORDER BY is_default DESC, updated_at DESC')
      .all(ep, '')
    if (!rows.length) return null
    const hit = rows[0]
    return {
      endpoint: hit.endpoint,
      apiKey: hit.api_key,
      accessKeyId: hit.access_key_id || '',
      secretAccessKey: hit.secret_access_key || '',
    }
  }

  /** 记录一次探测结果，并保留每个模型最近 60 条历史（前端画延迟趋势用） */
  function recordProbe(id, ok, latencyMs, error = '') {
    const ts = now()
    db.prepare('UPDATE models SET last_ok=?, last_latency_ms=?, last_error=?, last_checked_at=?, updated_at=? WHERE id=?')
      .run(ok ? 1 : 0, latencyMs ?? null, String(error || ''), ts, ts, String(id))
    db.prepare('INSERT INTO probe_logs (id, model_id, ok, latency_ms, error, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(newId('prb'), String(id), ok ? 1 : 0, latencyMs ?? null, String(error || ''), ts)
    db.prepare(`DELETE FROM probe_logs WHERE model_id = ? AND id NOT IN (
      SELECT id FROM probe_logs WHERE model_id = ? ORDER BY created_at DESC LIMIT 60)`).run(String(id), String(id))
  }

  function listProbes(modelId, limit = 30) {
    return db.prepare('SELECT * FROM probe_logs WHERE model_id = ? ORDER BY created_at DESC LIMIT ?')
      .all(String(modelId), Math.min(60, Math.max(1, Number(limit) || 30)))
      .map(r => ({ id: r.id, ok: Boolean(r.ok), latencyMs: r.latency_ms ?? null, error: r.error || '', createdAt: r.created_at }))
      .reverse()
  }

  // ───────────── 中心密钥 ─────────────
  function listKeys() {
    return db.prepare('SELECT * FROM client_keys ORDER BY created_at DESC').all().map(keyFromRow)
  }
  function keyUsage(keyId) {
    const row = db.prepare(`SELECT COUNT(*) AS calls,
      COALESCE(SUM(prompt_tokens + completion_tokens), 0) AS tokens,
      SUM(CASE WHEN status >= 400 OR status = 0 THEN 1 ELSE 0 END) AS errors,
      MAX(created_at) AS last_call
      FROM call_logs WHERE client_key_id = ?`).get(keyId)
    return {
      calls: row?.calls || 0,
      tokens: row?.tokens || 0,
      errors: row?.errors || 0,
      lastCallAt: row?.last_call || '',
    }
  }
  function listKeysWithUsage() {
    return listKeys().map(k => ({ ...k, usage: keyUsage(k.id) }))
  }
  function createKey({ name, allowModels = '*', scopes = ['models:read', 'chat:invoke'], note = '', expiresAt = '' }) {
    const cleanName = String(name || '').trim()
    if (!cleanName) throw new Error('请填写密钥名称')
    const { raw, hash, prefix } = generateClientKey()
    const id = newId('key')
    db.prepare(`INSERT INTO client_keys (id, name, key_hash, key_prefix, enabled, allow_models, scopes, note, expires_at, created_at)
      VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?)`).run(
      id, cleanName, hash, prefix,
      String(allowModels || '*'),
      (Array.isArray(scopes) ? scopes : String(scopes).split(',')).map(s => String(s).trim()).filter(Boolean).join(','),
      String(note || '').trim(), String(expiresAt || '').trim(), now()
    )
    return { id, name: cleanName, key: raw, prefix, allowModels, scopes, expiresAt }
  }
  function rotateKey(id) {
    const row = db.prepare('SELECT * FROM client_keys WHERE id = ?').get(id)
    if (!row) throw new Error('密钥不存在')
    const { raw, hash, prefix } = generateClientKey()
    db.prepare('UPDATE client_keys SET key_hash = ?, key_prefix = ? WHERE id = ?').run(hash, prefix, id)
    return { id, name: row.name, key: raw, prefix }
  }
  function updateKey(id, patch) {
    const row = db.prepare('SELECT * FROM client_keys WHERE id = ?').get(id)
    if (!row) throw new Error('密钥不存在')
    db.prepare(`UPDATE client_keys SET name=?, allow_models=?, scopes=?, note=?, expires_at=?, enabled=? WHERE id=?`).run(
      String(patch.name ?? row.name).trim() || row.name,
      String(patch.allowModels ?? row.allow_models),
      Array.isArray(patch.scopes) ? patch.scopes.join(',') : String(patch.scopes ?? row.scopes),
      String(patch.note ?? row.note).trim(),
      String(patch.expiresAt ?? row.expires_at).trim(),
      patch.enabled === undefined ? row.enabled : (patch.enabled ? 1 : 0),
      id
    )
    return keyFromRow(db.prepare('SELECT * FROM client_keys WHERE id = ?').get(id))
  }
  function deleteKey(id) {
    db.prepare('DELETE FROM client_keys WHERE id = ?').run(id)
  }
  function findKeyByRaw(raw) {
    return db.prepare('SELECT * FROM client_keys WHERE key_hash = ?').get(hashKey(raw))
  }
  function touchKey(id, at, ip) {
    db.prepare('UPDATE client_keys SET last_used_at = ?, last_used_ip = ? WHERE id = ?').run(at, ip || '', id)
  }

  // ───────────── 调用日志 ─────────────
  function addLog(entry) {
    db.prepare(`INSERT INTO call_logs (id, client_key_id, client_key_name, model_id, model_name, endpoint,
      status, latency_ms, prompt_tokens, completion_tokens, stream, source_ip, error, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      newId('log'),
      entry.clientKeyId || null, entry.clientKeyName || '',
      entry.modelId || null, entry.modelName || '', entry.endpoint || '',
      entry.status ?? 0, entry.latencyMs ?? null,
      entry.promptTokens || 0, entry.completionTokens || 0,
      entry.stream ? 1 : 0, entry.sourceIp || '', String(entry.error || ''), now()
    )
  }
  function queryLogs({ keyId = '', modelId = '', status = '', since = '', until = '', limit = 50, offset = 0 } = {}) {
    const where = []
    const args = []
    if (keyId) { where.push('client_key_id = ?'); args.push(keyId) }
    if (modelId) { where.push('model_id = ?'); args.push(modelId) }
    if (status === 'error') where.push('(status >= 400 OR status = 0)')
    else if (status === 'ok') where.push('status >= 200 AND status < 400')
    if (since) { where.push('created_at >= ?'); args.push(since) }
    if (until) { where.push('created_at <= ?'); args.push(until) }
    const clause = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const total = db.prepare(`SELECT COUNT(*) AS n FROM call_logs ${clause}`).get(...args).n
    const rows = db.prepare(`SELECT * FROM call_logs ${clause} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
      .all(...args, Math.min(200, Math.max(1, Number(limit) || 50)), Math.max(0, Number(offset) || 0))
    return { total, logs: rows.map(logFromRow) }
  }
  function pruneLogs(keep = 5000) {
    db.prepare(`DELETE FROM call_logs WHERE id NOT IN (SELECT id FROM call_logs ORDER BY created_at DESC LIMIT ?)`)
      .run(Math.max(100, Number(keep) || 5000))
  }

  // ───────────── 统计 ─────────────
  function overview() {
    const models = listModels()
    const withLatency = models.filter(m => m.lastLatencyMs != null)
    const since24h = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    const since7d = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString()
    const day = db.prepare(`SELECT COUNT(*) AS calls,
      COALESCE(SUM(prompt_tokens + completion_tokens), 0) AS tokens,
      SUM(CASE WHEN status >= 400 OR status = 0 THEN 1 ELSE 0 END) AS errors,
      AVG(latency_ms) AS avg_latency
      FROM call_logs WHERE created_at >= ?`).get(since24h)
    const week = db.prepare(`SELECT COUNT(*) AS calls,
      COALESCE(SUM(prompt_tokens + completion_tokens), 0) AS tokens
      FROM call_logs WHERE created_at >= ?`).get(since7d)
    const daily = db.prepare(`SELECT substr(created_at, 1, 10) AS d, COUNT(*) AS calls,
      COALESCE(SUM(prompt_tokens + completion_tokens), 0) AS tokens,
      SUM(CASE WHEN status >= 400 OR status = 0 THEN 1 ELSE 0 END) AS errors
      FROM call_logs WHERE created_at >= ? GROUP BY d ORDER BY d ASC`).all(since7d)
    const topModels = db.prepare(`SELECT model_name, COUNT(*) AS calls,
      COALESCE(SUM(prompt_tokens + completion_tokens), 0) AS tokens, AVG(latency_ms) AS avg_latency
      FROM call_logs WHERE created_at >= ? GROUP BY model_name ORDER BY calls DESC LIMIT 6`).all(since7d)
    const topKeys = db.prepare(`SELECT client_key_name, COUNT(*) AS calls,
      COALESCE(SUM(prompt_tokens + completion_tokens), 0) AS tokens
      FROM call_logs WHERE created_at >= ? GROUP BY client_key_name ORDER BY calls DESC LIMIT 6`).all(since7d)
    const failing = models.filter(m => !m.lastOk && (m.lastCheckedAt || m.lastLatencyMs != null))
    const plans = listPlans()
    const soon = new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().slice(0, 10)
    const expiringPlans = plans.filter(p => p.expiresAt && p.expiresAt <= soon)
    return {
      models: {
        total: models.length,
        enabled: models.filter(m => m.enabled).length,
        ok: models.filter(m => m.lastOk).length,
        failing: failing.length,
        avgLatencyMs: withLatency.length
          ? Math.round(withLatency.reduce((s, m) => s + m.lastLatencyMs, 0) / withLatency.length)
          : null,
      },
      keys: { total: db.prepare('SELECT COUNT(*) AS n FROM client_keys').get().n },
      plans: { total: plans.length, expiring: expiringPlans.length },
      day: {
        calls: day?.calls || 0,
        tokens: day?.tokens || 0,
        errors: day?.errors || 0,
        avgLatencyMs: day?.avg_latency ? Math.round(day.avg_latency) : null,
      },
      week: { calls: week?.calls || 0, tokens: week?.tokens || 0 },
      daily: daily.map(r => ({ date: r.d, calls: r.calls, tokens: r.tokens, errors: r.errors || 0 })),
      topModels: topModels.map(r => ({ name: r.model_name, calls: r.calls, tokens: r.tokens, avgLatencyMs: r.avg_latency ? Math.round(r.avg_latency) : null })),
      topKeys: topKeys.map(r => ({ name: r.client_key_name || '（未命名）', calls: r.calls, tokens: r.tokens })),
      failingModels: failing.map(m => ({ id: m.id, name: m.name, model: m.model, error: m.lastError, endpoint: m.endpoint })),
      expiringPlans: expiringPlans.map(p => ({ id: p.id, name: p.name, expiresAt: p.expiresAt })),
    }
  }

  // ───────────── 与 zen-gitsync 同步 ─────────────
  async function readZenConfig() {
    try {
      return JSON.parse(await readFile(zenConfigPath, 'utf8'))
    } catch (e) {
      throw new Error(`读取 zen-gitsync 配置失败（${zenConfigPath}）：${e.message}`)
    }
  }

  /** 预览：zen-gitsync 里有哪些模型、哪些会被导入 */
  async function previewZenImport() {
    const raw = await readZenConfig()
    const seed = Array.isArray(raw.models) ? raw.models : []
    const existing = new Set(db.prepare('SELECT endpoint, model, api_key FROM models').all()
      .map(r => `${r.endpoint}\u0000${r.model}\u0000${r.api_key}`))
    const items = seed.map(m => {
      const endpoint = String(m?.baseURL || '').trim().replace(/\/+$/, '')
      const model = String(m?.model || '').trim()
      const apiKey = String(m?.apiKey || '')
      const dup = existing.has(`${endpoint}\u0000${model}\u0000${apiKey}`)
      return {
        name: String(m?.name || model),
        endpoint, model,
        apiKeyMasked: maskKey(apiKey),
        isDefault: Boolean(m?.isDefault),
        action: !endpoint || !model ? 'skip' : dup ? 'exists' : 'import',
      }
    })
    return { path: zenConfigPath, total: seed.length, items }
  }

  async function importFromZenConfig() {
    const raw = await readZenConfig()
    const seed = Array.isArray(raw.models) ? raw.models : []
    const seen = new Set(db.prepare('SELECT endpoint, model, api_key FROM models').all()
      .map(r => `${r.endpoint}\u0000${r.model}\u0000${r.api_key}`))
    let imported = 0
    let skipped = 0
    for (const m of seed) {
      const endpoint = String(m?.baseURL || '').trim().replace(/\/+$/, '')
      const model = String(m?.model || '').trim()
      const apiKey = String(m?.apiKey || '')
      if (!endpoint || !model) { skipped += 1; continue }
      const k = `${endpoint}\u0000${model}\u0000${apiKey}`
      if (seen.has(k)) { skipped += 1; continue }
      seen.add(k)
      saveModel({
        name: String(m?.name || model),
        endpoint, model, apiKey,
        tags: ['zen-gitsync'],
        isDefault: Boolean(m?.isDefault),
      })
      imported += 1
    }
    return { imported, skipped, total: seed.length, path: zenConfigPath }
  }

  /** 回写：把 hub 里启用的模型写回 zen-gitsync（先自动备份 config.json） */
  async function exportToZenConfig() {
    const raw = await readZenConfig()
    const backupPath = `${zenConfigPath}.hub-backup-${Date.now()}`
    await copyFile(zenConfigPath, backupPath)
    const rows = db.prepare('SELECT * FROM models WHERE enabled = 1 ORDER BY sort_order ASC').all()
    const oldByKey = new Map((raw.models || []).map(m => [`${String(m.baseURL || '').replace(/\/+$/, '')}\u0000${m.model}`, m]))
    const next = rows.map(r => {
      const prev = oldByKey.get(`${r.endpoint}\u0000${r.model}`)
      return {
        id: prev?.id || `hub-${r.id}`,
        name: r.name,
        baseURL: r.endpoint,
        model: r.model,
        apiKey: r.api_key,
        ...(r.access_key_id ? { accessKeyId: r.access_key_id, secretAccessKey: r.secret_access_key } : {}),
        isDefault: Boolean(r.is_default),
      }
    })
    const hubKeys = new Set(rows.map(r => `${r.endpoint}\u0000${r.model}`))
    const localOnly = (raw.models || []).filter(m => !hubKeys.has(`${String(m.baseURL || '').replace(/\/+$/, '')}\u0000${m.model}`))
    raw.models = [...next, ...localOnly]
    await writeFile(zenConfigPath, JSON.stringify(raw, null, 2), 'utf8')
    return { synced: next.length, keptLocal: localOnly.length, backupPath }
  }

  // ───────────── 备份 / 恢复 ─────────────
  function exportAll() {
    const dump = (table) => db.prepare(`SELECT * FROM ${table}`).all()
    return {
      version: 2,
      exportedAt: now(),
      models: dump('models'),
      plans: dump('plans'),
      clientKeys: dump('client_keys').map(({ key_hash, ...rest }) => rest),
      ipWhitelist: dump('ip_whitelist'),
      settings: dump('settings').filter(s => !/password|token|secret/i.test(s.key)),
    }
  }

  return {
    getSetting, setSetting,
    listPlans, getPlan, savePlan, deletePlan,
    listModels, getModel, getModelRow, saveModel, deleteModel, setDefault, reorder,
    getProviderCredential, recordProbe, listProbes,
    listKeys, listKeysWithUsage, createKey, rotateKey, updateKey, deleteKey, findKeyByRaw, keyUsage, touchKey,
    addLog, queryLogs, pruneLogs, overview,
    previewZenImport, importFromZenConfig, exportToZenConfig, exportAll,
    zenConfigPath,
  }
}
