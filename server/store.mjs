// Hub 数据访问与业务逻辑：模型 CRUD、探测、中心密钥校验、与 zen-gitsync 同步。
import { createHash, randomUUID } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { modelFromRow, newId } from './db.mjs'

const now = () => new Date().toISOString()

export function createHubStore(db, options = {}) {
  const zenConfigPath = options.zenConfigPath || resolve(process.env.USERPROFILE || process.env.HOME, '.zen-gitsync/config.json')

  function listModels({ includeDisabled = true } = {}) {
    const rows = includeDisabled
      ? db.prepare('SELECT * FROM models ORDER BY sort_order ASC, created_at ASC').all()
      : db.prepare('SELECT * FROM models WHERE enabled = 1 ORDER BY sort_order ASC, created_at ASC').all()
    return rows.map(modelFromRow)
  }

  function getModelRow(id) {
    return db.prepare('SELECT * FROM models WHERE id = ?').get(id)
  }

  function getModel(id) {
    return modelFromRow(getModelRow(id))
  }

  function saveModel(input, existingId = null) {
    const ts = now()
    const existing = existingId ? getModelRow(existingId) : null
    // SavedModelList 内部用 Number(id) 维护状态表，所以模型 ID 用自增数字字符串
    const id = existing?.id || String((Number(db.prepare('SELECT MAX(CAST(id AS INTEGER)) AS n FROM models').get().n) || 0) + 1)

    const endpoint = String(input.endpoint || existing?.endpoint || '').trim().replace(/\/+$/, '')
    const model = String(input.model || existing?.model || '').trim()
    if (!endpoint || !model) throw new Error('endpoint 和 model 为必填项')
    let parsed
    try { parsed = new URL(endpoint) } catch { throw new Error('endpoint 格式不正确') }
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('endpoint 仅支持 http/https')

    const hasNewKey = typeof input.apiKey === 'string' && input.apiKey.trim().length > 0
    const apiKey = hasNewKey ? input.apiKey.trim() : (existing?.api_key || '')
    const name = String(input.name || existing?.name || model).trim() || model
    const planName = String(input.planName ?? existing?.plan_name ?? '').trim()
    const tags = Array.isArray(input.tags) ? input.tags.map(String).filter(Boolean) : (() => {
      try { return JSON.parse(existing?.tags || '[]') } catch { return [] }
    })()
    const enabled = input.enabled === undefined ? (existing ? Boolean(existing.enabled) : true) : Boolean(input.enabled)
    const isDefault = Boolean(input.isDefault)

    const count = db.prepare('SELECT COUNT(*) AS n FROM models').get().n
    const sortOrder = Number.isFinite(input.sortOrder) ? Number(input.sortOrder)
      : (existing?.sort_order ?? count)

    if (isDefault) db.prepare('UPDATE models SET is_default = 0').run()

    if (existing) {
      db.prepare(`
        UPDATE models SET name=?, endpoint=?, model=?, api_key=?, access_key_id=?, secret_access_key=?,
          plan_name=?, tags=?, is_default=?, enabled=?, sort_order=?, updated_at=?
        WHERE id=?
      `).run(
        name, endpoint, model, apiKey,
        String(input.accessKeyId ?? existing.access_key_id ?? ''),
        String(input.secretAccessKey ?? existing.secret_access_key ?? ''),
        planName, JSON.stringify(tags), isDefault ? 1 : 0, enabled ? 1 : 0, sortOrder, ts, id
      )
    } else {
      db.prepare(`
        INSERT INTO models (id, name, endpoint, model, api_key, access_key_id, secret_access_key,
          plan_name, tags, is_default, enabled, sort_order, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, name, endpoint, model, apiKey,
        String(input.accessKeyId || ''), String(input.secretAccessKey || ''),
        planName, JSON.stringify(tags), isDefault || count === 0 ? 1 : 0,
        enabled ? 1 : 0, sortOrder, ts, ts
      )
    }
    return getModel(id)
  }

  function deleteModel(id) {
    const row = getModelRow(id)
    if (!row) return false
    db.prepare('DELETE FROM models WHERE id = ?').run(id)
    if (row.is_default) {
      const next = db.prepare('SELECT id FROM models ORDER BY sort_order ASC, created_at ASC LIMIT 1').get()
      if (next) db.prepare('UPDATE models SET is_default = 1 WHERE id = ?').run(next.id)
    }
    return true
  }

  function setDefault(id) {
    if (!getModelRow(id)) return false
    db.prepare('UPDATE models SET is_default = 0').run()
    db.prepare('UPDATE models SET is_default = 1 WHERE id = ?').run(id)
    return true
  }

  function reorder(ids) {
    const all = db.prepare('SELECT id FROM models').all().map(r => r.id)
    if (ids.length !== all.length || new Set(ids).size !== all.length || ids.some(id => !all.includes(id))) {
      throw new Error('模型列表已变化，请刷新后重试')
    }
    const stmt = db.prepare('UPDATE models SET sort_order = ? WHERE id = ?')
    db.transaction(() => ids.forEach((id, i) => stmt.run(i, id)))()
  }

  /** 按 endpoint 取回该供应商最近保存的明文 Key（用于添加同供应商新模型时复用） */
  function getProviderCredential(endpoint) {
    const ep = String(endpoint || '').trim().replace(/\/+$/, '')
    const rows = db.prepare('SELECT * FROM models WHERE endpoint = ? AND api_key != ? ORDER BY is_default DESC, updated_at DESC').all(ep, '')
    if (!rows.length) return null
    const hit = rows[0]
    return {
      endpoint: hit.endpoint,
      apiKey: hit.api_key,
      accessKeyId: hit.access_key_id || '',
      secretAccessKey: hit.secret_access_key || '',
    }
  }

  function recordProbe(id, ok, latencyMs, error = '') {
    db.prepare('UPDATE models SET last_ok=?, last_latency_ms=?, last_error=?, updated_at=? WHERE id=?')
      .run(ok ? 1 : 0, latencyMs, String(error || ''), now(), id)
  }

  /** 从 ~/.zen-gitsync/config.json 导入模型（不覆盖已存在的相同 endpoint+model+key） */
  async function importFromZenConfig() {
    let raw
    try { raw = JSON.parse(await readFile(zenConfigPath, 'utf8')) } catch (e) {
      throw new Error(`读取 zen-gitsync 配置失败: ${e.message}`)
    }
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
        planName: '从 zen-gitsync 导入',
        isDefault: Boolean(m?.isDefault),
      })
      imported += 1
    }
    return { imported, skipped, total: seed.length }
  }

  /** 把启用且连通正常的模型同步到 zen-gitsync config.json（用于「双向同步」的回写方向） */
  async function exportToZenConfig() {
    let raw
    try { raw = JSON.parse(await readFile(zenConfigPath, 'utf8')) } catch (e) {
      throw new Error(`读取 zen-gitsync 配置失败: ${e.message}`)
    }
    const rows = db.prepare('SELECT * FROM models WHERE enabled = 1 ORDER BY sort_order ASC').all()
    const oldByKey = new Map((raw.models || []).map(m => [`${String(m.baseURL || '').replace(/\/+$/, '')}\u0000${m.model}`, m]))
    const next = rows.map((r, i) => {
      const key = `${r.endpoint}\u0000${r.model}`
      const prev = oldByKey.get(key)
      return {
        id: prev?.id || `hub-${r.id}`,
        name: r.name,
        baseURL: r.endpoint,
        model: r.model,
        apiKey: r.api_key,
        ...(r.access_key_id ? { accessKeyId: r.access_key_id, secretAccessKey: r.secret_access_key } : {}),
        isDefault: Boolean(r.is_default),
        _order: i,
      }
    })
    // 保留 zen-gitsync 本地独有（未纳入 hub 管理）的模型
    const hubKeys = new Set(rows.map(r => `${r.endpoint}\u0000${r.model}`))
    const localOnly = (raw.models || []).filter(m => !hubKeys.has(`${String(m.baseURL || '').replace(/\/+$/, '')}\u0000${m.model}`))
    raw.models = [...next, ...localOnly].map(({ _order, ...m }) => m)
    await writeFile(zenConfigPath, JSON.stringify(raw, null, 2), 'utf8')
    return { synced: next.length, keptLocal: localOnly.length }
  }

  return {
    listModels, getModel, getModelRow, saveModel, deleteModel, setDefault, reorder,
    getProviderCredential, recordProbe, importFromZenConfig, exportToZenConfig,
    zenConfigPath,
  }
}
