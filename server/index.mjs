// AI 模型配置中心后端：管理 API + 对外 OpenAI 兼容 API + 静态前端。
import express from 'express'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createAiModelMiddleware, queryModelQuota } from 'ai-model-form'
import { openDb, hashPassword, verifyPassword, modelFromRow } from './db.mjs'
import { createHubStore } from './store.mjs'
import { probeModel, probeMany } from './probe.mjs'
import { createAdminAuth, createClientAuth } from './auth.mjs'
import { getClientIp, ipMatchesRule, isLoopback, normalizeIp, parseRule } from './ipWhitelist.mjs'
import { createUserStore } from './userStore.mjs'
import { createRelay } from './relay.mjs'
import { createUserApi } from './userApi.mjs'
import {
  anthropicError, createAnthropicStreamTranslator, estimateTokens, formatSse, translateRequest, translateResponse,
} from './anthropic.mjs'
import {
  createResponsesStreamTranslator,
  responsesError,
  translateRequest as translateResponsesRequest,
  translateResponse as translateResponsesResponse,
} from './responses.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

export function createApp(options = {}) {
  const db = openDb(options.dbPath || resolve(ROOT, 'data/hub.sqlite'))
  const store = createHubStore(db, options)
  const adminAuth = createAdminAuth({
    adminPasswordHash: options.adminPasswordHash || process.env.HUB_ADMIN_PASSWORD_HASH || '',
    sessionTtlMs: options.sessionTtlMs,
  })
  const clientAuth = createClientAuth(store, { rateLimitPerMin: options.rateLimitPerMin || 120 })

  // 「我的 AI」多用户 + 设备中继
  const userStore = createUserStore(db)
  const relay = createRelay({
    userStore,
    requestTimeoutMs: options.relayTimeoutMs,
    pingIntervalMs: options.relayPingIntervalMs,
    pongTimeoutMs: options.relayPongTimeoutMs,
  })

  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', false)

  // ───────────── 基础中间件 ─────────────
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'SAMEORIGIN')
    res.setHeader('Referrer-Policy', 'no-referrer')
    // Vue 运行时模板编译需要 unsafe-eval；其余一律自源
    res.setHeader('Content-Security-Policy',
      "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-eval'; connect-src 'self'")
    next()
  })
  // 上限给到 40mb：/my 的聊天可以把图片（base64 dataURL）随消息一起发上来，
  // 单图压到 ~1MB 上下、最多 6 张也还在 10mb 量级，8mb 太紧。
  app.use(express.json({ limit: options.bodyLimit || '40mb' }))

  const now = () => new Date().toISOString()

  // ───────────── IP 白名单 ─────────────
  // 开启后：/api/* 与 /v1/* 只放行白名单内的 IP；本机回环始终放行，避免把自己锁死。
  function isWhitelistEnabled() {
    return store.getSetting('ip_whitelist_enabled', '0') === '1'
  }
  function setWhitelistEnabled(enabled) {
    store.setSetting('ip_whitelist_enabled', enabled ? '1' : '0')
  }
  function listWhitelist() {
    return db.prepare('SELECT id, rule, note, created_at FROM ip_whitelist ORDER BY created_at ASC').all()
      .map(r => ({ id: r.id, rule: r.rule, note: r.note || '', createdAt: r.created_at }))
  }
  function isIpAllowed(ip) {
    if (!isWhitelistEnabled()) return true
    if (isLoopback(ip)) return true
    return listWhitelist().some(entry => ipMatchesRule(ip, entry.rule))
  }

  app.use((req, res, next) => {
    if (!isWhitelistEnabled()) return next()
    const p = req.path
    if (p !== '/api' && !p.startsWith('/api/') && p !== '/v1' && !p.startsWith('/v1/')) return next()
    const ip = getClientIp(req)
    if (isIpAllowed(ip)) return next()
    if (p.startsWith('/v1')) {
      return res.status(403).json({ error: { message: `IP ${ip} 不在白名单内`, type: 'ip_not_allowed' } })
    }
    return res.status(403).json({ message: `IP ${ip} 不在白名单内` })
  })

  // ───────────── 健康检查（公开）─────────────
  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'ai-model-hub', time: now() })
  })

  // ───────────── 管理端登录 ─────────────
  app.post('/api/admin/login', (req, res) => {
    try {
      const result = adminAuth.login(String(req.body?.password || ''), getClientIp(req))
      res.json({ ok: true, ...result })
    } catch (err) {
      res.status(err.status || 401).json({ message: err.message })
    }
  })
  app.post('/api/admin/logout', (req, res) => {
    const token = String(req.headers['x-admin-token'] || '')
    adminAuth.logout(token)
    res.json({ ok: true })
  })

  // ───────────── 管理端 API ─────────────
  const admin = express.Router()
  admin.use(adminAuth.middleware)

  admin.get('/admin/session', (req, res) => {
    res.json({ ok: true, ip: getClientIp(req), expiresAt: new Date(req.adminSession.expiresAt).toISOString() })
  })

  admin.get('/overview', (_req, res) => res.json(store.overview()))

  // —— 模型 ——
  admin.get('/models', (_req, res) => res.json({ models: store.listModels() }))
  admin.get('/models/:id', (req, res) => {
    const m = store.getModel(req.params.id)
    if (!m) return res.status(404).json({ message: '模型不存在' })
    res.json({ model: m, probes: store.listProbes(m.id, 30) })
  })
  admin.post('/models', (req, res) => {
    try {
      const m = store.saveModel(req.body || {})
      res.status(201).json({ model: m })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.put('/models/:id', (req, res) => {
    try {
      const m = store.saveModel(req.body || {}, req.params.id)
      res.json({ model: m })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.patch('/models/:id', (req, res) => {
    try {
      const m = store.saveModel(req.body || {}, req.params.id)
      res.json({ model: m })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.delete('/models/:id', (req, res) => {
    if (!store.deleteModel(req.params.id)) return res.status(404).json({ message: '模型不存在' })
    res.json({ ok: true })
  })
  admin.post('/models/:id/default', (req, res) => {
    if (!store.setDefault(req.params.id)) return res.status(404).json({ message: '模型不存在' })
    res.json({ ok: true })
  })
  admin.post('/models/reorder', (req, res) => {
    try {
      store.reorder(Array.isArray(req.body?.ids) ? req.body.ids : [])
      res.json({ ok: true })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.post('/models/:id/test', async (req, res) => {
    const row = store.getModelRow(req.params.id)
    if (!row) return res.status(404).json({ ok: false, message: '模型不存在' })
    const result = await probeModel({ endpoint: row.endpoint, modelName: row.model, apiKey: row.api_key })
    store.recordProbe(row.id, result.ok, result.latencyMs, result.ok ? '' : result.message)
    res.json(result)
  })
  admin.post('/models/test-all', async (req, res) => {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : null
    const rows = db.prepare('SELECT * FROM models WHERE enabled = 1').all()
      .filter(r => !ids || ids.includes(String(r.id)))
    const results = await probeMany(rows.map(r => ({ id: r.id, endpoint: r.endpoint, modelName: r.model, apiKey: r.api_key })))
    for (const r of results) store.recordProbe(r.id, r.ok, r.latencyMs, r.ok ? '' : r.message)
    res.json({ results })
  })
  admin.get('/models/:id/probes', (req, res) => res.json({ probes: store.listProbes(req.params.id, 60) }))

  // —— ai-model-form 组件兼容路由（AddModelForm / SavedModelList 用）——
  // 注意：/models/reorder、/models/export、/models/import、/models/saved 必须放在 /models/:id 之前
  admin.get('/ai-model/models/saved', (_req, res) => {
    res.json({ models: store.listModels().map(toFormModel) })
  })
  admin.get('/ai-model/models/export', (_req, res) => {
    const rows = db.prepare('SELECT * FROM models ORDER BY sort_order ASC, created_at ASC').all()
    res.json({
      version: 1,
      exportedAt: now(),
      models: rows.map(r => ({
        endpoint: r.endpoint,
        modelName: r.model,
        displayName: r.name,
        apiKey: r.api_key || '',
        ...(r.access_key_id
          ? { accessKeyId: r.access_key_id, secretAccessKey: r.secret_access_key || '' }
          : {}),
        isDefault: Boolean(r.is_default),
      })),
    })
  })
  admin.post('/ai-model/models/import', (req, res) => {
    const body = req.body
    const list = Array.isArray(body) ? body : (Array.isArray(body?.models) ? body.models : null)
    if (!list) return res.status(400).json({ message: '导入数据格式不正确：缺少 models 数组' })
    const rows = db.prepare('SELECT endpoint, model, api_key FROM models').all()
    const seen = new Set(rows.map(r => `${String(r.endpoint || '').replace(/\/+$/, '')}\u0000${r.model}\u0000${r.api_key || ''}`))
    let imported = 0
    let skipped = 0
    let madeDefault = false
    for (const item of list) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) { skipped += 1; continue }
      const endpoint = String(item.endpoint || '').trim().replace(/\/+$/, '')
      const modelName = String(item.modelName || '').trim()
      if (!endpoint || !modelName) { skipped += 1; continue }
      const apiKey = typeof item.apiKey === 'string' ? item.apiKey : ''
      const dedupeKey = `${endpoint}\u0000${modelName}\u0000${apiKey}`
      if (seen.has(dedupeKey)) { skipped += 1; continue }
      const wantDefault = item.isDefault === true && !madeDefault
      try {
        store.saveModel({
          name: String(item.displayName || modelName).trim() || modelName,
          endpoint,
          model: modelName,
          apiKey,
          accessKeyId: typeof item.accessKeyId === 'string' ? item.accessKeyId : '',
          secretAccessKey: typeof item.secretAccessKey === 'string' ? item.secretAccessKey : '',
          planId: typeof item.planId === 'string' ? item.planId : '',
          tags: Array.isArray(item.tags) ? item.tags : undefined,
          notes: typeof item.notes === 'string' ? item.notes : undefined,
          isDefault: wantDefault,
        })
        seen.add(dedupeKey)
        imported += 1
        if (wantDefault) madeDefault = true
      } catch {
        skipped += 1
      }
    }
    res.json({ imported, skipped, models: store.listModels().map(toFormModel) })
  })
  admin.post('/ai-model/models/reorder', (req, res) => {
    const rawIds = req.body?.ids
    if (!Array.isArray(rawIds)) return res.status(400).json({ message: '缺少必填参数: ids' })
    try {
      store.reorder(rawIds.map(String))
      res.json({ ok: true, message: '排序已保存' })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.get('/ai-model/provider-credential', (req, res) => {
    const cred = store.getProviderCredential(req.query?.endpoint)
    if (!cred) return res.status(404).json({ message: '该供应商暂无已保存的凭据' })
    res.json(cred)
  })
  admin.post('/ai-model/models', (req, res) => {
    try {
      const m = store.saveModel(fromFormModel(req.body || {}))
      res.status(201).json({ id: Number(m.id), message: '保存成功', model: toFormModel(m) })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.put('/ai-model/models/:id', (req, res) => {
    try {
      const m = store.saveModel(fromFormModel(req.body || {}), req.params.id)
      res.json({ id: Number(m.id), message: '更新成功', model: toFormModel(m) })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.delete('/ai-model/models/:id', (req, res) => {
    if (!store.deleteModel(req.params.id)) return res.status(404).json({ message: '模型不存在' })
    const def = db.prepare('SELECT id FROM models WHERE is_default = 1 LIMIT 1').get()
    res.json({ message: '删除成功', defaultId: def ? Number(def.id) : null })
  })
  admin.post('/ai-model/models/:id/default', (req, res) => {
    if (!store.setDefault(req.params.id)) return res.status(404).json({ message: '模型不存在' })
    res.json({ id: Number(req.params.id), message: '已设为默认' })
  })
  admin.post('/ai-model/models/:id/copy', (req, res) => {
    const source = store.getModelRow(req.params.id)
    if (!source) return res.status(404).json({ message: '模型不存在' })
    const bodyName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : ''
    const displayName = bodyName || `${source.name || source.model} 副本`
    let tags = []
    try { tags = JSON.parse(source.tags || '[]') } catch { tags = [] }
    try {
      const m = store.saveModel({
        name: displayName,
        endpoint: source.endpoint,
        model: source.model,
        apiKey: source.api_key,
        accessKeyId: source.access_key_id || '',
        secretAccessKey: source.secret_access_key || '',
        planId: source.plan_id || '',
        planName: source.plan_name || '',
        tags: Array.isArray(tags) ? tags : [],
        notes: source.notes || '',
        enabled: Boolean(source.enabled),
        isDefault: false,
      })
      res.status(201).json({ id: Number(m.id), message: '复制成功', model: toFormModel(m) })
    } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.post('/ai-model/models/:id/test', async (req, res) => {
    const row = store.getModelRow(req.params.id)
    if (!row) return res.status(404).json({ ok: false, message: '模型不存在' })
    const result = await probeModel({ endpoint: row.endpoint, modelName: row.model, apiKey: row.api_key })
    store.recordProbe(row.id, result.ok, result.latencyMs, result.ok ? '' : result.message)
    res.json({ id: Number(row.id), ...result })
  })
  admin.get('/ai-model/models/:id/quota', async (req, res) => {
    const row = store.getModelRow(req.params.id)
    if (!row) return res.status(404).json({ ok: false, message: '模型不存在' })
    const result = await queryModelQuota({
      endpoint: row.endpoint,
      apiKey: row.api_key || '',
      accessKeyId: row.access_key_id || '',
      secretAccessKey: row.secret_access_key || '',
    })
    res.json(result)
  })
  admin.post('/ai-model/test', async (req, res) => {
    const b = req.body || {}
    const row = b.id != null ? store.getModelRow(b.id) : null
    res.json(await probeModel({
      endpoint: b.endpoint || row?.endpoint || '',
      modelName: b.modelName || row?.model || '',
      apiKey: b.apiKey || row?.api_key || '',
    }))
  })

  function toFormModel(m) {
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
  function fromFormModel(b) {
    return {
      name: b.displayName, endpoint: b.endpoint, model: b.modelName,
      apiKey: b.apiKey, accessKeyId: b.accessKeyId, secretAccessKey: b.secretAccessKey,
    }
  }

  // —— 套餐（Token Plan）——
  admin.get('/plans', (_req, res) => res.json({ plans: store.listPlans() }))
  admin.post('/plans', (req, res) => {
    try { res.status(201).json({ plan: store.savePlan(req.body || {}) }) } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.put('/plans/:id', (req, res) => {
    try { res.json({ plan: store.savePlan(req.body || {}, req.params.id) }) } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.delete('/plans/:id', (req, res) => { store.deletePlan(req.params.id); res.json({ ok: true }) })

  // —— 中心密钥 ——
  admin.get('/keys', (_req, res) => res.json({ keys: store.listKeysWithUsage() }))
  admin.post('/keys', (req, res) => {
    try { res.status(201).json(store.createKey(req.body || {})) } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.patch('/keys/:id', (req, res) => {
    try { res.json({ key: store.updateKey(req.params.id, req.body || {}) }) } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.post('/keys/:id/rotate', (req, res) => {
    try { res.json(store.rotateKey(req.params.id)) } catch (e) { res.status(400).json({ message: e.message }) }
  })
  admin.delete('/keys/:id', (req, res) => { store.deleteKey(req.params.id); res.json({ ok: true }) })

  // —— 调用日志 ——
  admin.get('/logs', (req, res) => {
    res.json(store.queryLogs({
      keyId: String(req.query.keyId || ''),
      modelId: String(req.query.modelId || ''),
      status: String(req.query.status || ''),
      since: String(req.query.since || ''),
      until: String(req.query.until || ''),
      limit: Number(req.query.limit) || 50,
      offset: Number(req.query.offset) || 0,
    }))
  })
  admin.post('/logs/prune', (req, res) => {
    store.pruneLogs(Number(req.body?.keep) || 5000)
    res.json({ ok: true })
  })

  // —— IP 白名单 ——
  admin.get('/ip-whitelist', (req, res) => {
    res.json({ enabled: isWhitelistEnabled(), entries: listWhitelist(), currentIp: getClientIp(req) })
  })
  admin.post('/ip-whitelist', (req, res) => {
    const parsed = parseRule(req.body?.rule)
    if (!parsed) return res.status(400).json({ message: 'IP 或 CIDR 格式不正确（示例：1.2.3.4 或 1.2.3.0/24）' })
    const note = String(req.body?.note || '').trim().slice(0, 80)
    if (db.prepare('SELECT id FROM ip_whitelist WHERE rule = ?').get(parsed.text)) {
      return res.status(409).json({ message: '该规则已存在' })
    }
    const id = `ip-${Math.random().toString(36).slice(2, 12)}`
    db.prepare('INSERT INTO ip_whitelist (id, rule, note, created_at) VALUES (?, ?, ?, ?)').run(id, parsed.text, note, now())
    res.status(201).json({ id, rule: parsed.text, note })
  })
  admin.delete('/ip-whitelist/:id', (req, res) => {
    db.prepare('DELETE FROM ip_whitelist WHERE id = ?').run(req.params.id)
    res.json({ ok: true })
  })
  admin.post('/ip-whitelist/toggle', (req, res) => {
    const enabled = Boolean(req.body?.enabled)
    if (enabled) {
      const ip = getClientIp(req)
      if (!isLoopback(ip) && !listWhitelist().some(e => ipMatchesRule(ip, e.rule))) {
        return res.status(400).json({ message: `开启前请先把当前 IP（${ip}）加入白名单，否则会把自己挡在外面` })
      }
    }
    setWhitelistEnabled(enabled)
    res.json({ ok: true, enabled })
  })
  admin.post('/ip-whitelist/current', (req, res) => {
    const rule = normalizeIp(getClientIp(req))
    if (!rule) return res.status(400).json({ message: '无法识别当前 IP' })
    const existing = db.prepare('SELECT id FROM ip_whitelist WHERE rule = ?').get(rule)
    if (existing) return res.json({ ok: true, id: existing.id, rule, existed: true })
    const id = `ip-${Math.random().toString(36).slice(2, 12)}`
    db.prepare('INSERT INTO ip_whitelist (id, rule, note, created_at) VALUES (?, ?, ?, ?)').run(id, rule, '当前访问 IP', now())
    res.status(201).json({ ok: true, id, rule })
  })

  // —— 安全：改管理密码 ——
  admin.post('/security/password', (req, res) => {
    const current = String(req.body?.current || '')
    const next = String(req.body?.next || '')
    if (next.length < 8) return res.status(400).json({ message: '新密码至少 8 位' })
    if (!verifyPassword(current, options.adminPasswordHash || process.env.HUB_ADMIN_PASSWORD_HASH || '')) {
      return res.status(401).json({ message: '当前密码不正确' })
    }
    const hash = hashPassword(next)
    adminAuth.setPasswordHash(hash)
    if (options.onPasswordChange) options.onPasswordChange(hash)
    res.json({ ok: true })
  })

  // —— 与 zen-gitsync 同步 ——
  admin.get('/sync/zen/preview', async (_req, res) => {
    try { res.json(await store.previewZenImport()) } catch (e) { res.status(500).json({ message: e.message }) }
  })
  admin.post('/sync/zen/import', async (_req, res) => {
    try { res.json(await store.importFromZenConfig()) } catch (e) { res.status(500).json({ message: e.message }) }
  })
  admin.post('/sync/zen/export', async (_req, res) => {
    try { res.json(await store.exportToZenConfig()) } catch (e) { res.status(500).json({ message: e.message }) }
  })

  // —— 邀请码（邀请注册「我的 AI」用户）——
  admin.get('/invites', (_req, res) => res.json({ invites: userStore.listInvites() }))
  admin.post('/invites', (req, res) => {
    try {
      res.status(201).json({ invite: userStore.createInvite({ note: req.body?.note, expiresAt: req.body?.expiresAt }) })
    } catch (e) { res.status(e.status || 400).json({ message: e.message }) }
  })
  admin.delete('/invites/:code', (req, res) => {
    if (!userStore.deleteInvite(req.params.code)) return res.status(404).json({ message: '邀请码不存在' })
    res.json({ ok: true })
  })

  // —— 备份 ——
  admin.get('/backup/export', (_req, res) => res.json(store.exportAll()))

  // 「我的 AI」用户端 API（必须在管理端 /api 鉴权之前挂载，否则会被 adminAuth 拦下）
  app.use('/api', createUserApi({ userStore, relay, options }))

  app.use('/api', admin)

  // 包中间件的 /ai-model/providers 与 /ai-model/models?endpoint= 同样要求管理端登录
  app.use('/api', (req, res, next) => (req.path.startsWith('/ai-model/') ? adminAuth.middleware(req, res, next) : next()))
  app.use('/api', createAiModelMiddleware())

  // ───────────── 对外 API（中心密钥）─────────────
  const v1 = express.Router()

  function keyAllowsModel(client, modelId) {
    const allow = String(client.allow_models || '*')
    if (allow === '*') return true
    return allow.split(',').map(s => s.trim()).includes(String(modelId))
  }

  /** 解析客户端传入的 model：hub id / 模型名 / 显示名，只返回启用的模型 */
  function resolveModel(name) {
    const raw = String(name || '').trim()
    if (!raw) return null
    const byId = store.getModelRow(raw)
    if (byId && byId.enabled) return byId
    return db.prepare(`SELECT * FROM models WHERE enabled = 1 AND (model = ? OR name = ?)
      ORDER BY is_default DESC, sort_order ASC LIMIT 1`).get(raw, raw)
  }

  v1.get('/models', clientAuth.requireScope('models:read'), (req, res) => {
    const models = store.listModels({ includeDisabled: false }).filter(m => keyAllowsModel(req.client, m.id))
    res.json({
      object: 'list',
      data: models.map(m => ({
        id: m.model,
        hub_id: m.id,
        object: 'model',
        created: Math.floor(Date.parse(m.createdAt || Date.now()) / 1000),
        owned_by: m.planName || 'ai-model-hub',
        display_name: m.name,
        last_latency_ms: m.lastLatencyMs,
        last_ok: m.lastOk,
      })),
    })
  })

  // 给 g ai（zen-gitsync）同步模型完整配置用：必须包含上游 apiKey 原文
  v1.get('/sync/models', clientAuth.requireScope('models:read'), (req, res) => {
    const rows = db.prepare('SELECT * FROM models WHERE enabled = 1 ORDER BY sort_order ASC, created_at ASC').all()
    const models = rows
      .filter(r => keyAllowsModel(req.client, r.id))
      .map(r => {
        let tags = []
        try { tags = Array.isArray(JSON.parse(r.tags || '[]')) ? JSON.parse(r.tags || '[]') : [] } catch { tags = [] }
        return {
          hub_id: String(r.id),
          name: r.name,
          endpoint: r.endpoint,
          model: r.model,
          apiKey: r.api_key || '',
          accessKeyId: r.access_key_id || '',
          secretAccessKey: r.secret_access_key || '',
          isDefault: Boolean(r.is_default),
          enabled: Boolean(r.enabled),
          tags,
          planName: r.plan_name || '',
        }
      })
    res.json({ object: 'list', models })
  })

  v1.get('/providers', clientAuth.requireScope('models:read'), (req, res) => {
    const byEndpoint = new Map()
    for (const m of store.listModels({ includeDisabled: false })) {
      if (!keyAllowsModel(req.client, m.id)) continue
      const entry = byEndpoint.get(m.endpoint) || { endpoint: m.endpoint, models: [], plan_names: [] }
      entry.models.push(m.model)
      if (m.planName && !entry.plan_names.includes(m.planName)) entry.plan_names.push(m.planName)
      byEndpoint.set(m.endpoint, entry)
    }
    res.json({ object: 'list', data: Array.from(byEndpoint.values()) })
  })

  v1.get('/models/:id', clientAuth.requireScope('models:read'), (req, res) => {
    const row = resolveModel(req.params.id)
    if (!row || !keyAllowsModel(req.client, row.id)) {
      return res.status(404).json({ error: { message: '模型不存在或该密钥无权访问', type: 'invalid_request_error' } })
    }
    const m = modelFromRow(row)
    res.json({
      id: m.model, hub_id: m.id, object: 'model', owned_by: m.planName || 'ai-model-hub',
      display_name: m.name, last_latency_ms: m.lastLatencyMs, last_ok: m.lastOk,
    })
  })

  v1.get('/usage', clientAuth.requireScope('models:read'), (req, res) => {
    res.json({ object: 'usage', key: req.client.name, ...store.keyUsage(req.client.id) })
  })

  // OpenAI 兼容转发：支持 stream（逐块透传，不缓冲）
  v1.post('/chat/completions', clientAuth.requireScope('chat:invoke'), async (req, res) => {
    const startedAt = Date.now()
    const sourceIp = getClientIp(req)
    const requested = String(req.body?.model || '').trim()
    const row = resolveModel(requested)
    if (!row) {
      store.addLog({ clientKeyId: req.client.id, clientKeyName: req.client.name, status: 404, latencyMs: Date.now() - startedAt, sourceIp, error: `模型不存在: ${requested}` })
      return res.status(404).json({ error: { message: `模型 "${requested}" 不存在或未启用`, type: 'invalid_request_error' } })
    }
    if (!keyAllowsModel(req.client, row.id)) {
      return res.status(403).json({ error: { message: '该密钥无权调用此模型', type: 'permission_error' } })
    }

    const wantStream = req.body?.stream === true
    const upstreamBody = { ...req.body, model: row.model }
    // 让上游在流式结束时附带 usage，方便中心记账
    if (wantStream && !upstreamBody.stream_options) upstreamBody.stream_options = { include_usage: true }
    const headers = {
      'Content-Type': 'application/json',
      ...(row.api_key ? { Authorization: `Bearer ${row.api_key}` } : {}),
    }

    const ac = new AbortController()
    const idleMs = options.upstreamIdleTimeoutMs || 180_000
    let idleTimer = setTimeout(() => ac.abort(), idleMs)
    const resetIdle = () => { clearTimeout(idleTimer); idleTimer = setTimeout(() => ac.abort(), idleMs) }
    const onClose = () => { if (!res.writableEnded) ac.abort() }
    // 注意：不能监听 req 的 close —— express.json() 读完 body 后请求流就会 close，
    // 那时上游还没发出去，会被误判成客户端断开。监听 res 的 close 才是连接真正断开。
    res.on('close', onClose)

    let usage = null
    let status = 0
    try {
      const upstream = await fetch(`${row.endpoint}/chat/completions`, {
        method: 'POST', headers, body: JSON.stringify(upstreamBody), signal: ac.signal,
      })
      status = upstream.status
      const contentType = upstream.headers.get('content-type') || 'application/json'

      if (!wantStream || !upstream.body || !upstream.ok) {
        const text = await upstream.text()
        try { usage = JSON.parse(text)?.usage || null } catch { /* 非 JSON */ }
        store.addLog({
          clientKeyId: req.client.id, clientKeyName: req.client.name,
          modelId: row.id, modelName: row.model, endpoint: row.endpoint,
          status, latencyMs: Date.now() - startedAt, sourceIp, stream: false,
          promptTokens: usage?.prompt_tokens || 0, completionTokens: usage?.completion_tokens || 0,
          error: upstream.ok ? '' : text.slice(0, 300),
        })
        res.status(status)
        res.setHeader('Content-Type', contentType)
        return res.send(text)
      }

      // 流式：逐块透传 + 顺带抓 usage
      res.status(status)
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache')
      res.setHeader('Connection', 'keep-alive')
      res.setHeader('X-Accel-Buffering', 'no')
      res.flushHeaders?.()

      const reader = upstream.body.getReader()
      let carry = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        resetIdle()
        const chunk = Buffer.from(value)
        res.write(chunk)
        carry = (carry + chunk.toString('utf8')).slice(-32_768)
        for (const line of carry.split('\n')) {
          if (!line.startsWith('data:')) continue
          const payload = line.slice(5).trim()
          if (!payload || payload === '[DONE]') continue
          if (!payload.includes('"usage"')) continue
          try {
            const parsed = JSON.parse(payload)
            if (parsed?.usage) usage = parsed.usage
          } catch { /* 残缺分片，等下一块 */ }
        }
      }
      res.end()
      store.addLog({
        clientKeyId: req.client.id, clientKeyName: req.client.name,
        modelId: row.id, modelName: row.model, endpoint: row.endpoint,
        status, latencyMs: Date.now() - startedAt, sourceIp, stream: true,
        promptTokens: usage?.prompt_tokens || 0, completionTokens: usage?.completion_tokens || 0,
      })
    } catch (err) {
      const aborted = err?.name === 'AbortError'
      store.addLog({
        clientKeyId: req.client.id, clientKeyName: req.client.name,
        modelId: row.id, modelName: row.model, endpoint: row.endpoint,
        status: status || 502, latencyMs: Date.now() - startedAt, sourceIp, stream: wantStream,
        error: aborted ? '上游超时或客户端中断' : String(err?.message || err),
      })
      if (!res.headersSent) {
        res.status(502).json({ error: { message: `上游调用失败: ${err?.message || err}`, type: 'api_error' } })
      } else {
        res.end()
      }
    } finally {
      clearTimeout(idleTimer)
      res.off('close', onClose)
    }
  })

  // ───────────── Anthropic Messages 协议兼容层（Claude Code 等）─────────────
  /** 鉴权失败等错误统一转成 Anthropic 错误形状 */
  function anthropicAuth(scope) {
    const mw = clientAuth.requireScope(scope)
    return (req, res, next) => {
      const origJson = res.json.bind(res)
      res.json = (body) => {
        if (body && body.error && !body.type) {
          return origJson({ type: 'error', error: { type: body.error.type || 'api_error', message: body.error.message || '' } })
        }
        return origJson(body)
      }
      mw(req, res, (err) => {
        res.json = origJson
        next(err)
      })
    }
  }

  function resolveDefaultModel() {
    return db.prepare('SELECT * FROM models WHERE enabled = 1 AND is_default = 1 ORDER BY sort_order ASC, created_at ASC LIMIT 1').get()
      || db.prepare('SELECT * FROM models WHERE enabled = 1 ORDER BY sort_order ASC, created_at ASC LIMIT 1').get()
      || null
  }

  /** Anthropic 侧 model：先按中心模型解析；claude*（如后台小模型）找不到时回落到默认启用模型 */
  function resolveAnthropicModel(requested) {
    const found = resolveModel(requested)
    if (found) return found
    if (/^claude/i.test(String(requested || '').trim())) return resolveDefaultModel()
    return null
  }

  function upstreamErrorMessage(text, status) {
    try {
      const parsed = JSON.parse(text)
      const msg = parsed?.error?.message
        || parsed?.message
        || (typeof parsed?.error === 'string' ? parsed.error : '')
      if (msg) return String(msg)
    } catch { /* 非 JSON */ }
    return String(text || '').trim().slice(0, 300) || `上游返回 HTTP ${status}`
  }

  v1.post('/messages/count_tokens', anthropicAuth('chat:invoke'), (req, res) => {
    res.json({ input_tokens: estimateTokens(req.body || {}) })
  })

  v1.post('/messages', anthropicAuth('chat:invoke'), async (req, res) => {
    const startedAt = Date.now()
    const sourceIp = getClientIp(req)
    const requested = String(req.body?.model || '').trim()
    const row = resolveAnthropicModel(requested)
    if (!row) {
      store.addLog({ clientKeyId: req.client.id, clientKeyName: req.client.name, status: 404, latencyMs: Date.now() - startedAt, sourceIp, error: `模型不存在: ${requested}` })
      return res.status(404).json(anthropicError(404, `模型 "${requested}" 不存在或未启用`))
    }
    if (!keyAllowsModel(req.client, row.id)) {
      return res.status(403).json(anthropicError(403, '该密钥无权调用此模型'))
    }

    const wantStream = req.body?.stream === true
    const upstreamBody = translateRequest(req.body || {}, { model: row.model })
    const headers = {
      'Content-Type': 'application/json',
      ...(row.api_key ? { Authorization: `Bearer ${row.api_key}` } : {}),
    }

    const ac = new AbortController()
    const idleMs = options.upstreamIdleTimeoutMs || 180_000
    let idleTimer = setTimeout(() => ac.abort(), idleMs)
    const resetIdle = () => { clearTimeout(idleTimer); idleTimer = setTimeout(() => ac.abort(), idleMs) }
    const onClose = () => { if (!res.writableEnded) ac.abort() }
    res.on('close', onClose)

    let usage = null
    let status = 0
    let streamTranslator = null
    try {
      const upstream = await fetch(`${row.endpoint}/chat/completions`, {
        method: 'POST', headers, body: JSON.stringify(upstreamBody), signal: ac.signal,
      })
      status = upstream.status

      if (!upstream.ok) {
        const text = await upstream.text()
        try { usage = JSON.parse(text)?.usage || null } catch { /* 非 JSON */ }
        store.addLog({
          clientKeyId: req.client.id, clientKeyName: req.client.name,
          modelId: row.id, modelName: row.model, endpoint: row.endpoint,
          status, latencyMs: Date.now() - startedAt, sourceIp, stream: false,
          error: text.slice(0, 300),
        })
        return res.status(status).json(anthropicError(status, upstreamErrorMessage(text, status)))
      }

      if (!wantStream) {
        const text = await upstream.text()
        let parsed = null
        try { parsed = JSON.parse(text) } catch { /* 非 JSON */ }
        if (!parsed || typeof parsed !== 'object') {
          store.addLog({
            clientKeyId: req.client.id, clientKeyName: req.client.name,
            modelId: row.id, modelName: row.model, endpoint: row.endpoint,
            status, latencyMs: Date.now() - startedAt, sourceIp, stream: false,
            error: '上游返回非 JSON 响应',
          })
          return res.status(502).json(anthropicError(502, '上游返回异常响应'))
        }
        usage = parsed.usage || null
        store.addLog({
          clientKeyId: req.client.id, clientKeyName: req.client.name,
          modelId: row.id, modelName: row.model, endpoint: row.endpoint,
          status, latencyMs: Date.now() - startedAt, sourceIp, stream: false,
          promptTokens: usage?.prompt_tokens || 0, completionTokens: usage?.completion_tokens || 0,
        })
        return res.json(translateResponse(parsed, { model: row.model }))
      }

      res.status(200)
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache')
      res.setHeader('Connection', 'keep-alive')
      res.setHeader('X-Accel-Buffering', 'no')
      res.flushHeaders?.()

      streamTranslator = createAnthropicStreamTranslator({ model: row.model })
      const writeEvents = (events) => {
        for (const e of events) res.write(formatSse(e.type, e.data))
      }
      writeEvents(streamTranslator.start())

      if (!upstream.body) {
        writeEvents(streamTranslator.fail(502, '上游未返回流式响应'))
        res.end()
        store.addLog({
          clientKeyId: req.client.id, clientKeyName: req.client.name,
          modelId: row.id, modelName: row.model, endpoint: row.endpoint,
          status: 502, latencyMs: Date.now() - startedAt, sourceIp, stream: true,
          error: '上游未返回流式响应',
        })
        return
      }

      const reader = upstream.body.getReader()
      let buf = ''
      const processLine = (rawLine) => {
        const line = rawLine.replace(/\r$/, '')
        if (!line.startsWith('data:')) return
        const payload = line.slice(5).trim()
        if (!payload || payload === '[DONE]') return
        let chunk = null
        try { chunk = JSON.parse(payload) } catch { return }
        if (chunk?.usage) usage = chunk.usage
        resetIdle()
        writeEvents(streamTranslator.push(chunk))
      }
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        resetIdle()
        buf += Buffer.from(value).toString('utf8')
        let idx
        while ((idx = buf.indexOf('\n')) >= 0) {
          processLine(buf.slice(0, idx))
          buf = buf.slice(idx + 1)
        }
      }
      if (buf) processLine(buf)
      writeEvents(streamTranslator.finish())
      res.end()
      store.addLog({
        clientKeyId: req.client.id, clientKeyName: req.client.name,
        modelId: row.id, modelName: row.model, endpoint: row.endpoint,
        status, latencyMs: Date.now() - startedAt, sourceIp, stream: true,
        promptTokens: usage?.prompt_tokens || 0, completionTokens: usage?.completion_tokens || 0,
      })
    } catch (err) {
      const aborted = err?.name === 'AbortError'
      const message = aborted ? '上游超时或客户端中断' : String(err?.message || err)
      store.addLog({
        clientKeyId: req.client.id, clientKeyName: req.client.name,
        modelId: row.id, modelName: row.model, endpoint: row.endpoint,
        status: status || 502, latencyMs: Date.now() - startedAt, sourceIp, stream: wantStream,
        error: message,
      })
      const code = status >= 400 ? status : 502
      if (!res.headersSent) {
        res.status(code).json(anthropicError(code, `上游调用失败: ${message}`))
      } else if (!res.writableEnded && !res.destroyed) {
        const events = streamTranslator
          ? streamTranslator.fail(code, `上游调用失败: ${message}`)
          : [{ type: 'error', data: anthropicError(code, `上游调用失败: ${message}`) }]
        for (const e of events) res.write(formatSse(e.type, e.data))
        res.end()
      }
    } finally {
      clearTimeout(idleTimer)
      res.off('close', onClose)
    }
  })

  // ───────────── OpenAI Responses API 兼容层（Codex CLI 等）─────────────
  // Codex 0.180 起自定义 provider 只支持 wire_api = "responses"；这里把
  // /v1/responses 翻译成上游 /v1/chat/completions，流式事件按 Codex 的实现回传。
  function resolveResponsesModel(requested) {
    const found = resolveModel(requested)
    if (found) return found
    if (/^(?:gpt|o\d|codex)/i.test(String(requested || '').trim())) return resolveDefaultModel()
    return null
  }

  v1.post('/responses', clientAuth.requireScope('chat:invoke'), async (req, res) => {
    const startedAt = Date.now()
    const sourceIp = getClientIp(req)
    const requested = String(req.body?.model || '').trim()
    const row = resolveResponsesModel(requested)
    if (!row) {
      store.addLog({ clientKeyId: req.client.id, clientKeyName: req.client.name, status: 404, latencyMs: Date.now() - startedAt, sourceIp, error: `模型不存在: ${requested}` })
      return res.status(404).json(responsesError(404, `模型 "${requested}" 不存在或未启用`))
    }
    if (!keyAllowsModel(req.client, row.id)) {
      return res.status(403).json(responsesError(403, '该密钥无权调用此模型'))
    }

    const wantStream = req.body?.stream === true
    const upstreamBody = translateResponsesRequest(req.body || {}, { model: row.model })
    const headers = {
      'Content-Type': 'application/json',
      ...(row.api_key ? { Authorization: `Bearer ${row.api_key}` } : {}),
    }

    const ac = new AbortController()
    const idleMs = options.upstreamIdleTimeoutMs || 180_000
    let idleTimer = setTimeout(() => ac.abort(), idleMs)
    const resetIdle = () => { clearTimeout(idleTimer); idleTimer = setTimeout(() => ac.abort(), idleMs) }
    const onClose = () => { if (!res.writableEnded) ac.abort() }
    res.on('close', onClose)

    let usage = null
    let status = 0
    let streamTranslator = null
    try {
      const upstream = await fetch(`${row.endpoint}/chat/completions`, {
        method: 'POST', headers, body: JSON.stringify(upstreamBody), signal: ac.signal,
      })
      status = upstream.status

      if (!upstream.ok) {
        const text = await upstream.text()
        try { usage = JSON.parse(text)?.usage || null } catch { /* 非 JSON */ }
        store.addLog({
          clientKeyId: req.client.id, clientKeyName: req.client.name,
          modelId: row.id, modelName: row.model, endpoint: row.endpoint,
          status, latencyMs: Date.now() - startedAt, sourceIp, stream: false,
          error: text.slice(0, 300),
        })
        return res.status(status).json(responsesError(status, upstreamErrorMessage(text, status)))
      }

      if (!wantStream) {
        const text = await upstream.text()
        let parsed = null
        try { parsed = JSON.parse(text) } catch { /* 非 JSON */ }
        if (!parsed || typeof parsed !== 'object') {
          store.addLog({
            clientKeyId: req.client.id, clientKeyName: req.client.name,
            modelId: row.id, modelName: row.model, endpoint: row.endpoint,
            status, latencyMs: Date.now() - startedAt, sourceIp, stream: false,
            error: '上游返回非 JSON 响应',
          })
          return res.status(502).json(responsesError(502, '上游返回异常响应'))
        }
        usage = parsed.usage || null
        store.addLog({
          clientKeyId: req.client.id, clientKeyName: req.client.name,
          modelId: row.id, modelName: row.model, endpoint: row.endpoint,
          status, latencyMs: Date.now() - startedAt, sourceIp, stream: false,
          promptTokens: usage?.prompt_tokens || 0, completionTokens: usage?.completion_tokens || 0,
        })
        return res.json(translateResponsesResponse(parsed, { model: row.model }))
      }

      res.status(200)
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache')
      res.setHeader('Connection', 'keep-alive')
      res.setHeader('X-Accel-Buffering', 'no')
      res.flushHeaders?.()

      streamTranslator = createResponsesStreamTranslator({ model: row.model })
      const writeEvents = (events) => {
        for (const e of events) res.write(formatSse(e.type, e.data))
      }
      writeEvents(streamTranslator.start())

      if (!upstream.body) {
        writeEvents(streamTranslator.fail(502, '上游未返回流式响应'))
        res.end()
        store.addLog({
          clientKeyId: req.client.id, clientKeyName: req.client.name,
          modelId: row.id, modelName: row.model, endpoint: row.endpoint,
          status: 502, latencyMs: Date.now() - startedAt, sourceIp, stream: true,
          error: '上游未返回流式响应',
        })
        return
      }

      const reader = upstream.body.getReader()
      let buf = ''
      const processLine = (rawLine) => {
        const line = rawLine.replace(/\r$/, '')
        if (!line.startsWith('data:')) return
        const payload = line.slice(5).trim()
        if (!payload || payload === '[DONE]') return
        let chunk = null
        try { chunk = JSON.parse(payload) } catch { return }
        if (chunk?.usage) usage = chunk.usage
        resetIdle()
        writeEvents(streamTranslator.push(chunk))
      }
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        resetIdle()
        buf += Buffer.from(value).toString('utf8')
        let idx
        while ((idx = buf.indexOf('\n')) >= 0) {
          processLine(buf.slice(0, idx))
          buf = buf.slice(idx + 1)
        }
      }
      if (buf) processLine(buf)
      writeEvents(streamTranslator.finish())
      res.end()
      store.addLog({
        clientKeyId: req.client.id, clientKeyName: req.client.name,
        modelId: row.id, modelName: row.model, endpoint: row.endpoint,
        status, latencyMs: Date.now() - startedAt, sourceIp, stream: true,
        promptTokens: usage?.prompt_tokens || 0, completionTokens: usage?.completion_tokens || 0,
      })
    } catch (err) {
      const aborted = err?.name === 'AbortError'
      const message = aborted ? '上游超时或客户端中断' : String(err?.message || err)
      store.addLog({
        clientKeyId: req.client.id, clientKeyName: req.client.name,
        modelId: row.id, modelName: row.model, endpoint: row.endpoint,
        status: status || 502, latencyMs: Date.now() - startedAt, sourceIp, stream: wantStream,
        error: message,
      })
      const code = status >= 400 ? status : 502
      if (!res.headersSent) {
        res.status(code).json(responsesError(code, `上游调用失败: ${message}`))
      } else if (!res.writableEnded && !res.destroyed) {
        const events = streamTranslator ? streamTranslator.fail(code, `上游调用失败: ${message}`) : []
        for (const e of events) res.write(formatSse(e.type, e.data))
        res.end()
      }
    } finally {
      clearTimeout(idleTimer)
      res.off('close', onClose)
    }
  })

  app.use('/v1', v1)

  // ───────────── 静态前端 ─────────────
  const publicDir = resolve(ROOT, 'public')
  if (existsSync(publicDir)) {
    app.use(express.static(publicDir, {
      index: 'index.html',
      // 前端模块无构建指纹，强制浏览器每次带 ETag 校验，避免改了代码还在跑旧模块
      setHeaders(res, filePath) {
        if (/\.(js|mjs|css|html)$/i.test(filePath)) res.setHeader('Cache-Control', 'no-cache')
      },
    }))
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/v1')) return next()
      res.sendFile(resolve(publicDir, 'index.html'))
    })
  }

  // 每次 app.listen 时把 WebSocket 中继挂到同一个 HTTP server 上（/ws/device）
  const baseListen = app.listen.bind(app)
  app.listen = (...args) => {
    const server = baseListen(...args)
    relay.attach(server)
    return server
  }

  return { app, db, store, adminAuth, userStore, relay }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const envPath = resolve(ROOT, 'data/.env')
  const readHash = () => (existsSync(envPath)
    ? String(readFileSync(envPath, 'utf8').match(/HUB_ADMIN_PASSWORD_HASH=(.+)/)?.[1] || '').trim()
    : '')
  let adminHash = process.env.HUB_ADMIN_PASSWORD_HASH || readHash()
  if (!adminHash) {
    const password = process.env.HUB_ADMIN_PASSWORD || `ak_${Math.random().toString(36).slice(2)}`
    adminHash = hashPassword(password)
    mkdirSync(resolve(ROOT, 'data'), { recursive: true })
    writeFileSync(envPath, `HUB_ADMIN_PASSWORD_HASH=${adminHash}\nHUB_INITIAL_PASSWORD=${password}\n`, { mode: 0o600 })
    console.log(`首次启动，管理密码已写入 ${envPath}（请妥善保存）`)
  }
  const port = Number(process.env.PORT || 8790)
  const { app } = createApp({
    adminPasswordHash: adminHash,
    onPasswordChange(hash) {
      mkdirSync(resolve(ROOT, 'data'), { recursive: true })
      writeFileSync(envPath, `HUB_ADMIN_PASSWORD_HASH=${hash}\n`, { mode: 0o600 })
    },
  })
  app.listen(port, '127.0.0.1', () => {
    console.log(`ai-model-hub listening on http://127.0.0.1:${port}`)
  })
}
