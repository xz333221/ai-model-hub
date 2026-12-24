// AI 模型配置中心后端：管理 API + 对外 OpenAI 兼容 API + 静态前端。
import express from 'express'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createAiModelMiddleware } from 'ai-model-form'
import { timingSafeEqual } from 'node:crypto'
import { openDb, hashKey, hashPassword, verifyPassword, generateClientKey, newId, modelFromRow } from './db.mjs'
import { createHubStore } from './store.mjs'
import { probeModel } from './probe.mjs'
import { getClientIp, ipMatchesRule, isLoopback, normalizeIp, parseRule } from './ipWhitelist.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

export function createApp(options = {}) {
  const db = openDb(options.dbPath || resolve(ROOT, 'data/hub.sqlite'))
  const store = createHubStore(db, options)
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '16mb' }))

  const now = () => new Date().toISOString()

  // ===== IP 白名单 =====
  // 开启后：/api/* 与 /v1/* 只放行白名单内的 IP；本机回环（127.0.0.1 / ::1）始终放行，
  // 避免把自己锁死（服务器本机 curl / 保活探活仍可用）。
  function isWhitelistEnabled() {
    const row = db.prepare("SELECT value FROM settings WHERE key = 'ip_whitelist_enabled'").get()
    return row?.value === '1'
  }
  function setWhitelistEnabled(enabled) {
    db.prepare("INSERT INTO settings (key, value) VALUES ('ip_whitelist_enabled', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
      .run(enabled ? '1' : '0')
  }
  function listWhitelist() {
    return db.prepare('SELECT id, rule, note, created_at FROM ip_whitelist ORDER BY created_at ASC').all()
  }
  function isIpAllowed(ip) {
    if (!isWhitelistEnabled()) return true
    if (isLoopback(ip)) return true
    return listWhitelist().some(entry => ipMatchesRule(ip, entry.rule))
  }

  // 先过白名单再进任何业务路由（包括管理端登录与对外 API）
  app.use((req, res, next) => {
    if (!isWhitelistEnabled()) return next()
    if (!req.path.startsWith('/api/') && !req.path.startsWith('/v1/')) return next()
    const ip = getClientIp(req)
    if (isIpAllowed(ip)) return next()
    if (req.path.startsWith('/v1/')) {
      return res.status(403).json({ error: { message: `IP ${ip} 不在白名单内`, type: 'ip_not_allowed' } })
    }
    return res.status(403).json({ message: `IP ${ip} 不在白名单内` })
  })

  // 管理端会话令牌（内存态，重启后需重新登录）
  let sessionToken = generateClientKey().raw
  function ensureSession() {
    return sessionToken
  }

  function requireAdmin(req, res, next) {
    const provided = String(req.headers['x-admin-token'] || (req.headers.authorization || '').replace(/^Bearer\s+/i, ''))
    if (!provided || provided !== ensureSession()) {
      return res.status(401).json({ message: '管理端未登录或登录已过期' })
    }
    next()
  }

  // 对外中心密钥校验：ak_xxx → client_keys 表
  function authenticateClient(req, res, next) {
    const header = String(req.headers.authorization || '')
    const raw = header.startsWith('Bearer ') ? header.slice(7).trim()
      : String(req.headers['x-api-key'] || '').trim()
    if (!raw) return res.status(401).json({ error: { message: '缺少中心 API Key', type: 'authentication_error' } })
    const row = db.prepare('SELECT * FROM client_keys WHERE key_hash = ? AND enabled = 1').get(hashKey(raw))
    if (!row) return res.status(401).json({ error: { message: '中心 API Key 无效或已禁用', type: 'authentication_error' } })
    req.client = row
    db.prepare('UPDATE client_keys SET last_used_at = ?, last_used_ip = ? WHERE id = ?')
      .run(now(), getClientIp(req), row.id)
    next()
  }

  function logCall({ client, model, status, latencyMs, usage, error }) {
    db.prepare(`
      INSERT INTO call_logs (id, client_key_id, client_key_name, model_id, model_name, endpoint,
        status, latency_ms, prompt_tokens, completion_tokens, error, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      newId('log'), client?.id || null, client?.name || '', model?.id || null, model?.model || '',
      model?.endpoint || '', status ?? 0, latencyMs, usage?.prompt_tokens || 0,
      usage?.completion_tokens || 0, String(error || ''), now()
    )
  }

  // ===== 管理端登录 =====
  app.post('/api/admin/login', (req, res) => {
    const password = String(req.body?.password || '')
    if (!verifyPassword(password, options.adminPasswordHash || process.env.HUB_ADMIN_PASSWORD_HASH || '')) {
      return res.status(401).json({ message: '密码不正确' })
    }
    res.json({ ok: true, token: ensureSession() })
  })
  app.get('/api/admin/status', (req, res) => {
    res.json({ needsLogin: true, hasKeys: db.prepare('SELECT COUNT(*) AS n FROM client_keys').get().n > 0 })
  })

  // ===== 管理端：把 ai-model-form 的 SavedModelList 挂在同一套接口上 =====
  // 先接管 CRUD / 测试 / 导出 / 凭据复用，其余（/models?endpoint=、/providers）交给包中间件
  const adminRouter = express.Router()
  adminRouter.use(requireAdmin)

  // 与 ai-model-form SavedModelList 同形的列表（脱敏 + 数字 id + 延迟）
  adminRouter.get('/ai-model/models/saved', (_req, res) => {
    res.json({ models: store.listModels().map(fromStoreToForm) })
  })

  function fromStoreToForm(m) {
    return {
      id: Number(m.id),
      endpoint: m.endpoint,
      modelName: m.model,
      displayName: m.name,
      apiKeyMasked: m.apiKeyMasked,
      hasAkSk: m.hasAkSk,
      isDefault: m.isDefault,
      planName: m.planName,
      tags: m.tags,
      enabled: m.enabled,
      lastOk: m.lastOk,
      lastLatencyMs: m.lastLatencyMs,
      lastError: m.lastError,
    }
  }

  adminRouter.get('/ai-model/provider-credential', (req, res) => {
    const cred = store.getProviderCredential(req.query?.endpoint)
    if (!cred) return res.status(404).json({ message: '该供应商暂无已保存的凭据' })
    res.json(cred)
  })

  adminRouter.get('/ai-model/models/export', (_req, res) => {
    res.json({
      version: 1,
      exportedAt: now(),
      models: db.prepare('SELECT * FROM models ORDER BY sort_order ASC').all().map(r => ({
        id: r.id, endpoint: r.endpoint, modelName: r.model, displayName: r.name,
        apiKey: r.api_key, planName: r.plan_name, tags: JSON.parse(r.tags || '[]'),
        isDefault: Boolean(r.is_default), enabled: Boolean(r.enabled),
      })),
    })
  })

  adminRouter.post('/ai-model/models/import', (req, res) => {
    const list = Array.isArray(req.body) ? req.body : (Array.isArray(req.body?.models) ? req.body.models : null)
    if (!list) return res.status(400).json({ message: '缺少 models 数组' })
    let imported = 0, skipped = 0
    for (const item of list) {
      try {
        store.saveModel({
          name: item.displayName || item.modelName,
          endpoint: item.endpoint,
          model: item.modelName,
          apiKey: item.apiKey || '',
          planName: item.planName || '',
          isDefault: Boolean(item.isDefault),
        })
        imported += 1
      } catch { skipped += 1 }
    }
    res.json({ imported, skipped, models: store.listModels().map(fromStoreToForm) })
  })

  adminRouter.post('/ai-model/models', (req, res) => {
    try {
      const m = store.saveModel(req.body || {})
      res.status(201).json({ id: Number(m.id), message: '保存成功', model: fromStoreToForm(m) })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })

  adminRouter.put('/ai-model/models/:id', (req, res) => {
    try {
      const m = store.saveModel(req.body || {}, req.params.id)
      res.json({ id: Number(m.id), message: '更新成功', model: fromStoreToForm(m) })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })

  adminRouter.delete('/ai-model/models/:id', (req, res) => {
    if (!store.deleteModel(req.params.id)) return res.status(404).json({ message: '模型不存在' })
    res.json({ ok: true })
  })

  adminRouter.post('/ai-model/models/:id/default', (req, res) => {
    if (!store.setDefault(req.params.id)) return res.status(404).json({ message: '模型不存在' })
    res.json({ id: Number(req.params.id), message: '已设为默认' })
  })

  adminRouter.post('/ai-model/models/reorder', (req, res) => {
    try {
      store.reorder((req.body?.ids || []).map(Number))
      res.json({ ok: true })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })

  adminRouter.post('/ai-model/models/:id/copy', (req, res) => {
    const row = store.getModelRow(req.params.id)
    if (!row) return res.status(404).json({ message: '模型不存在' })
    const name = String(req.body?.displayName || `${row.name} 副本`)
    const m = store.saveModel({
      name, endpoint: row.endpoint, model: row.model, apiKey: row.api_key,
      accessKeyId: row.access_key_id, secretAccessKey: row.secret_access_key,
      planName: row.plan_name, tags: JSON.parse(row.tags || '[]'),
    })
    res.status(201).json({ id: Number(m.id), message: '复制成功', model: fromStoreToForm(m) })
  })

  adminRouter.post('/ai-model/test', async (req, res) => {
    const b = req.body || {}
    const id = b.id != null ? String(b.id) : null
    const row = id ? store.getModelRow(id) : null
    const result = await probeModel({
      endpoint: b.endpoint || row?.endpoint || '',
      modelName: b.modelName || row?.model || '',
      apiKey: b.apiKey || row?.api_key || '',
    })
    res.json(result)
  })

  adminRouter.post('/ai-model/models/:id/test', async (req, res) => {
    const row = store.getModelRow(req.params.id)
    if (!row) return res.status(404).json({ ok: false, message: '模型不存在' })
    const result = await probeModel({ endpoint: row.endpoint, modelName: row.model, apiKey: row.api_key })
    store.recordProbe(row.id, result.ok, result.latencyMs, result.ok ? '' : result.message)
    res.json(result)
  })

  adminRouter.get('/ai-model/models/:id/quota', (_req, res) => {
    res.json({ ok: false, supported: false, message: '额度查询暂未配置' })
  })

  // 管理端专属扩展接口
  adminRouter.get('/hub/models', (_req, res) => res.json({ models: store.listModels() }))
  adminRouter.get('/hub/keys', (_req, res) => {
    const rows = db.prepare('SELECT id, name, key_prefix, enabled, allow_models, created_at, last_used_at, last_used_ip FROM client_keys ORDER BY created_at DESC').all()
    res.json({ keys: rows })
  })
  adminRouter.post('/hub/keys', (req, res) => {
    const name = String(req.body?.name || '').trim()
    if (!name) return res.status(400).json({ message: '请填写密钥名称' })
    const { raw, hash, prefix } = generateClientKey()
    const id = newId('key')
    db.prepare('INSERT INTO client_keys (id, name, key_hash, key_prefix, enabled, allow_models, created_at) VALUES (?, ?, ?, ?, 1, ?, ?)')
      .run(id, name, hash, prefix, String(req.body?.allowModels || '*'), now())
    res.status(201).json({ id, name, key: raw, prefix })
  })
  adminRouter.post('/hub/keys/:id/toggle', (req, res) => {
    const row = db.prepare('SELECT enabled FROM client_keys WHERE id = ?').get(req.params.id)
    if (!row) return res.status(404).json({ message: '密钥不存在' })
    db.prepare('UPDATE client_keys SET enabled = ? WHERE id = ?').run(row.enabled ? 0 : 1, req.params.id)
    res.json({ ok: true, enabled: !row.enabled })
  })
  adminRouter.delete('/hub/keys/:id', (req, res) => {
    db.prepare('DELETE FROM client_keys WHERE id = ?').run(req.params.id)
    res.json({ ok: true })
  })
  adminRouter.get('/hub/logs', (req, res) => {
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50))
    res.json({ logs: db.prepare('SELECT * FROM call_logs ORDER BY created_at DESC LIMIT ?').all(limit) })
  })
  adminRouter.post('/hub/sync/import', async (_req, res) => {
    try { res.json(await store.importFromZenConfig()) } catch (e) { res.status(500).json({ message: e.message }) }
  })
  adminRouter.post('/hub/sync/export', async (_req, res) => {
    try { res.json(await store.exportToZenConfig()) } catch (e) { res.status(500).json({ message: e.message }) }
  })

  // ===== 管理端：IP 白名单 =====
  adminRouter.get('/hub/ip-whitelist', (req, res) => {
    res.json({
      enabled: isWhitelistEnabled(),
      entries: listWhitelist(),
      currentIp: getClientIp(req),
    })
  })
  adminRouter.post('/hub/ip-whitelist', (req, res) => {
    const raw = String(req.body?.rule || '').trim()
    const parsed = parseRule(raw)
    if (!parsed) return res.status(400).json({ message: 'IP 或 CIDR 格式不正确（示例：1.2.3.4 或 1.2.3.0/24）' })
    const note = String(req.body?.note || '').trim().slice(0, 80)
    const existing = db.prepare('SELECT id FROM ip_whitelist WHERE rule = ?').get(parsed.text)
    if (existing) return res.status(409).json({ message: '该规则已存在' })
    const id = newId('ip')
    db.prepare('INSERT INTO ip_whitelist (id, rule, note, created_at) VALUES (?, ?, ?, ?)')
      .run(id, parsed.text, note, now())
    res.status(201).json({ id, rule: parsed.text, note })
  })
  adminRouter.delete('/hub/ip-whitelist/:id', (req, res) => {
    db.prepare('DELETE FROM ip_whitelist WHERE id = ?').run(req.params.id)
    res.json({ ok: true })
  })
  adminRouter.post('/hub/ip-whitelist/toggle', (req, res) => {
    const enabled = Boolean(req.body?.enabled)
    if (enabled) {
      const ip = getClientIp(req)
      const entries = listWhitelist()
      if (!isLoopback(ip) && !entries.some(e => ipMatchesRule(ip, e.rule))) {
        return res.status(400).json({ message: `开启前请先把当前 IP（${ip}）加入白名单，否则会把自己挡在外面` })
      }
    }
    setWhitelistEnabled(enabled)
    res.json({ ok: true, enabled })
  })
  adminRouter.post('/hub/ip-whitelist/current', (req, res) => {
    const ip = getClientIp(req)
    const rule = normalizeIp(ip)
    if (!rule) return res.status(400).json({ message: '无法识别当前 IP' })
    const existing = db.prepare('SELECT id FROM ip_whitelist WHERE rule = ?').get(rule)
    if (existing) return res.json({ ok: true, id: existing.id, rule, existed: true })
    const id = newId('ip')
    db.prepare('INSERT INTO ip_whitelist (id, rule, note, created_at) VALUES (?, ?, ?, ?)')
      .run(id, rule, '当前访问 IP', now())
    res.status(201).json({ ok: true, id, rule })
  })

  app.use('/api', adminRouter)
  // 包中间件的 /ai-model/providers 与 /ai-model/models?endpoint= 也走管理端鉴权
  app.use('/api', (req, res, next) => {
    if (!req.path.startsWith('/ai-model/')) return next()
    return requireAdmin(req, res, next)
  })
  app.use('/api', createAiModelMiddleware())

  // ===== 对外 API（中心密钥鉴权）=====
  const publicApi = express.Router()
  publicApi.use(authenticateClient)

  publicApi.get('/models', (req, res) => {
    const models = store.listModels({ includeDisabled: false })
      .filter(m => req.client.allow_models === '*' || String(req.client.allow_models).split(',').includes(m.id))
    res.json({
      object: 'list',
      data: models.map(m => ({ id: m.model, hub_id: m.id, object: 'model', owned_by: m.planName || 'ai-model-hub', display_name: m.name, last_latency_ms: m.lastLatencyMs })),
    })
  })
  publicApi.get('/providers', (_req, res) => {
    const byEndpoint = new Map()
    for (const m of store.listModels({ includeDisabled: false })) {
      const entry = byEndpoint.get(m.endpoint) || { endpoint: m.endpoint, models: [], planNames: [] }
      entry.models.push(m.model)
      if (m.planName && !entry.planNames.includes(m.planName)) entry.planNames.push(m.planName)
      byEndpoint.set(m.endpoint, entry)
    }
    res.json({ object: 'list', data: Array.from(byEndpoint.values()) })
  })
  publicApi.get('/models/:id', (req, res) => {
    const m = store.getModel(req.params.id) || store.listModels().find(x => x.model === req.params.id)
    if (!m) return res.status(404).json({ error: { message: '模型不存在' } })
    res.json({ id: m.model, hub_id: m.id, object: 'model', owned_by: m.planName || 'ai-model-hub', display_name: m.name, last_latency_ms: m.lastLatencyMs, last_ok: m.lastOk })
  })

  // OpenAI 兼容转发：客户端只需带中心密钥 + 选择模型名 / hub 模型 ID
  publicApi.post('/chat/completions', async (req, res) => {
    const startedAt = Date.now()
    const targetName = String(req.body?.model || '').trim()
    const row = store.getModelRow(targetName) || db.prepare('SELECT * FROM models WHERE model = ? AND enabled = 1 ORDER BY is_default DESC LIMIT 1').get(targetName)
    if (!row) {
      logCall({ client: req.client, model: null, status: 404, latencyMs: Date.now() - startedAt, error: '模型不存在' })
      return res.status(404).json({ error: { message: `模型 "${targetName}" 不存在或未启用`, type: 'invalid_request_error' } })
    }
    if (req.client.allow_models !== '*' && !String(req.client.allow_models).split(',').includes(row.id)) {
      return res.status(403).json({ error: { message: '该密钥无权调用此模型', type: 'permission_error' } })
    }
    const model = modelFromRow(row)
    const upstreamHeaders = {
      'Content-Type': 'application/json',
      ...(row.api_key ? { Authorization: `Bearer ${row.api_key}` } : {}),
    }
    const upstreamBody = { ...req.body, model: row.model }
    const ac = new AbortController()
    const timer = setTimeout(() => ac.abort(), 120000)
    try {
      const upstream = await fetch(`${row.endpoint}/chat/completions`, {
        method: 'POST', headers: upstreamHeaders,
        body: JSON.stringify(upstreamBody), signal: ac.signal,
      })
      const text = await upstream.text()
      clearTimeout(timer)
      const latencyMs = Date.now() - startedAt
      let usage
      try { usage = JSON.parse(text)?.usage } catch { /* stream */ }
      logCall({ client: req.client, model, status: upstream.status, latencyMs, usage })
      res.status(upstream.status)
      if (upstream.headers.get('content-type')?.includes('text/event-stream')) {
        res.setHeader('Content-Type', 'text/event-stream')
      } else {
        res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json')
      }
      res.send(text)
    } catch (err) {
      clearTimeout(timer)
      const latencyMs = Date.now() - startedAt
      logCall({ client: req.client, model, status: 502, latencyMs, error: err?.message || String(err) })
      res.status(502).json({ error: { message: `上游调用失败: ${err?.message || err}`, type: 'api_error' } })
    }
  })

  app.use('/v1', publicApi)

  // 静态前端（public/ 直接托管，无需打包步骤）
  const publicDir = resolve(ROOT, 'public')
  if (existsSync(publicDir)) {
    app.use(express.static(publicDir, { index: 'index.html' }))
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/v1/')) return next()
      res.sendFile(resolve(publicDir, 'index.html'))
    })
  }

  return { app, db, store, ensureSession }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const envPath = resolve(ROOT, 'data/.env')
  let adminHash = process.env.HUB_ADMIN_PASSWORD_HASH || ''
  if (!adminHash && existsSync(envPath)) {
    adminHash = String(readFileSync(envPath, 'utf8').match(/HUB_ADMIN_PASSWORD_HASH=(.+)/)?.[1] || '').trim()
  }
  if (!adminHash) {
    const password = process.env.HUB_ADMIN_PASSWORD || generateClientKey().raw
    adminHash = hashPassword(password)
    mkdirSync(resolve(ROOT, 'data'), { recursive: true })
    writeFileSync(envPath, `HUB_ADMIN_PASSWORD_HASH=${adminHash}\nHUB_INITIAL_PASSWORD=${password}\n`, { mode: 0o600 })
    console.log(`首次启动，管理密码已写入 ${envPath}（请妥善保存）`)
  }
  const port = Number(process.env.PORT || 8790)
  const { app } = createApp({ adminPasswordHash: adminHash })
  app.listen(port, '127.0.0.1', () => {
    console.log(`ai-model-hub listening on http://127.0.0.1:${port}`)
  })
}
