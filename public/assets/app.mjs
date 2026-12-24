// AI Model Hub 控制台前端：直接复用 ai-model-form 的 AddModelForm 组件包（复用供应商凭据 + 延迟）。
import { createApp, h } from 'vue'
import { AddModelForm } from '/vendor/ai-model-form.mjs'

const $ = (s) => document.querySelector(s)
let adminToken = sessionStorage.getItem('hub_admin_token') || ''
let models = []
let keys = []
let logs = []
let ipWhitelist = { enabled: false, entries: [], currentIp: '' }
let currentView = 'models'
let addForm = null

const api = async (path, opts = {}) => {
  const res = await fetch(`/api${path}`, {
    ...opts,
    headers: {
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      ...(adminToken ? { 'x-admin-token': adminToken } : {}),
      ...(opts.headers || {}),
    },
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && !path.startsWith('/admin/login')) {
    logout(); throw new Error(data.message || '登录已过期')
  }
  if (!res.ok) throw new Error(data.message || `请求失败 (${res.status})`)
  return data
}

function toast(msg, kind = '') {
  const el = $('#toast')
  el.textContent = msg
  el.className = `toast ${kind}`
  clearTimeout(toast._t)
  toast._t = setTimeout(() => el.classList.add('hidden'), 3200)
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function fmtLatency(ms) {
  if (ms == null || !Number.isFinite(Number(ms))) return ''
  const n = Number(ms)
  return n >= 1000 ? `${(n / 1000).toFixed(1)}s` : `${Math.round(n)}ms`
}

function logout() {
  adminToken = ''
  sessionStorage.removeItem('hub_admin_token')
  $('#console').classList.add('hidden')
  $('#login').classList.remove('hidden')
}

async function login(password) {
  const res = await fetch('/api/admin/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || '登录失败')
  adminToken = data.token
  sessionStorage.setItem('hub_admin_token', adminToken)
  $('#login').classList.add('hidden')
  $('#console').classList.remove('hidden')
  await refreshAll()
}

async function refreshAll() {
  const [m, k, l, ip] = await Promise.all([
    api('/hub/models'), api('/hub/keys'), api('/hub/logs?limit=100'), api('/hub/ip-whitelist'),
  ])
  models = m.models
  keys = k.keys
  logs = l.logs
  ipWhitelist = ip
  render()
}

function render() {
  renderStats()
  renderModels()
  renderKeys()
  renderLogs()
  renderIpWhitelist()
}

function renderStats() {
  const okCount = models.filter(m => m.lastOk).length
  const avg = models.filter(m => m.lastLatencyMs != null)
  const avgMs = avg.length ? Math.round(avg.reduce((s, m) => s + m.lastLatencyMs, 0) / avg.length) : null
  const calls = logs.length
  const totalTokens = logs.reduce((s, x) => s + (x.prompt_tokens || 0) + (x.completion_tokens || 0), 0)
  $('#stats').innerHTML = `
    <div class="stat"><div class="label">已配置模型</div><div class="value">${models.length}</div></div>
    <div class="stat ok"><div class="label">连通正常</div><div class="value">${okCount}<small>/ ${models.length}</small></div></div>
    <div class="stat accent"><div class="label">平均响应延迟</div><div class="value">${avgMs != null ? fmtLatency(avgMs) : '—'}</div></div>
    <div class="stat"><div class="label">中心密钥 / 调用</div><div class="value">${keys.length}<small>/ ${calls} 次 · ${totalTokens.toLocaleString()} tokens</small></div></div>
  `
}

function renderModels() {
  const groups = [
    { key: 'ok', title: '可用模型', cls: 'ok', items: models.filter(m => m.lastOk) },
    { key: 'fail', title: '不可用模型', cls: 'fail', items: models.filter(m => !m.lastOk && m.lastLatencyMs != null) },
    { key: 'untested', title: '未检测 / 已禁用', cls: '', items: models.filter(m => !m.lastOk && m.lastLatencyMs == null) },
  ]
  $('#model-groups').innerHTML = groups.map(g => `
    <div class="group-title ${g.cls}">${g.title} <span class="badge">${g.items.length}</span></div>
    <div class="model-grid">
      ${g.items.length ? g.items.map(m => `
        <div class="model-card ${m.isDefault ? 'is-default' : ''} ${m.enabled ? '' : 'disabled'}">
          <div class="card-top">
            <div class="card-name">
              <span title="${esc(m.name)}">${esc(m.name)}</span>
              ${m.isDefault ? '<span class="chip default">★ 默认</span>' : ''}
              ${m.planName ? `<span class="chip plan">${esc(m.planName)}</span>` : ''}
            </div>
            <span class="chip ${m.lastOk ? 'ok' : m.lastLatencyMs != null ? 'fail' : 'untested'}">
              ${m.lastOk ? '已连通' : m.lastLatencyMs != null ? '未连通' : '未检测'}
              ${m.lastLatencyMs != null ? `<span class="latency">${fmtLatency(m.lastLatencyMs)}</span>` : ''}
            </span>
          </div>
          <div class="card-sub">${esc(m.model)} · ${esc(m.endpoint)}</div>
          <div class="card-meta">
            <span>Key ${esc(m.apiKeyMasked || '未设置')}</span>
            ${m.tags?.map(t => `<span>${esc(t)}</span>`).join('') || ''}
            ${m.enabled ? '' : '<span>已禁用</span>'}
          </div>
          ${m.lastError ? `<div class="card-error">${esc(m.lastError)}</div>` : ''}
          <div class="card-actions">
            <button class="btn ghost sm" data-act="test" data-id="${m.id}">测试</button>
            <button class="btn ghost sm" data-act="edit" data-id="${m.id}">编辑</button>
            ${m.isDefault ? '' : `<button class="btn ghost sm" data-act="default" data-id="${m.id}">设为默认</button>`}
            <button class="btn danger sm" data-act="delete" data-id="${m.id}">删除</button>
          </div>
        </div>
      `).join('') : '<div class="empty" style="grid-column:1/-1;padding:24px">暂无</div>'}
    </div>
  `).join('')

  $('#model-groups').querySelectorAll('[data-act]').forEach(btn => {
    btn.onclick = () => handleModelAction(btn.dataset.act, btn.dataset.id)
  })
}

async function handleModelAction(act, id) {
  try {
    if (act === 'test') {
      toast('正在检测连通性…')
      const r = await api(`/ai-model/models/${id}/test`, { method: 'POST' })
      toast(`${r.ok ? '已连通' : '未连通'} · ${fmtLatency(r.latencyMs)}`, r.ok ? 'ok' : 'err')
      await refreshAll()
    } else if (act === 'edit') {
      const m = models.find(x => String(x.id) === String(id))
      openAddModal(m)
    } else if (act === 'default') {
      await api(`/ai-model/models/${id}/default`, { method: 'POST' })
      toast('已设为默认模型', 'ok'); await refreshAll()
    } else if (act === 'delete') {
      if (!confirm('确定删除这个模型配置？')) return
      await api(`/ai-model/models/${id}`, { method: 'DELETE' })
      toast('已删除', 'ok'); await refreshAll()
    }
  } catch (e) { toast(e.message, 'err') }
}

function openAddModal(existing = null) {
  $('#modal-title').textContent = existing ? `编辑 · ${existing.name}` : '添加模型'
  $('#modal-body').innerHTML = ''
  const props = {
    apiBase: '/api/ai-model',
    theme: 'dark',
    locale: 'zh-CN',
    initial: existing ? {
      id: existing.id, endpoint: existing.endpoint, modelName: existing.model,
      displayName: existing.name, apiKey: '', hasAkSk: existing.hasAkSk,
    } : null,
    savedModels: models.map(m => ({
      endpoint: m.endpoint, modelName: m.model, displayName: m.name,
    })),
    savedProviders: [...new Set(models.map(m => m.endpoint))].map(endpoint => ({
      endpoint, label: endpoint, icon: '',
    })),
  }
  addForm = createApp({
    render: () => h(AddModelForm, {
      ...props,
      onCancel: closeModal,
      onSave: async () => {
        closeModal()
        toast('已保存', 'ok')
        await refreshAll()
      },
    }),
  })
  addForm.mount('#modal-body')
  $('#modal').classList.remove('hidden')
}

function closeModal() {
  if (addForm) { addForm.unmount(); addForm = null }
  $('#modal').classList.add('hidden')
}

function renderKeys() {
  $('#key-list').innerHTML = keys.length ? `
    <table>
      <thead><tr><th>名称</th><th>密钥前缀</th><th>状态</th><th>最近使用</th><th>创建时间</th><th></th></tr></thead>
      <tbody>${keys.map(k => `
        <tr>
          <td><strong>${esc(k.name)}</strong></td>
          <td><code>${esc(k.key_prefix)}••••</code></td>
          <td><span class="chip ${k.enabled ? 'ok' : 'fail'}">${k.enabled ? '启用' : '已禁用'}</span></td>
          <td>${k.last_used_at ? esc(k.last_used_at.slice(0, 19).replace('T', ' ')) : '—'}</td>
          <td>${esc(k.created_at.slice(0, 19).replace('T', ' '))}</td>
          <td style="text-align:right;white-space:nowrap">
            <button class="btn ghost sm" data-act="toggle" data-id="${k.id}">${k.enabled ? '禁用' : '启用'}</button>
            <button class="btn danger sm" data-act="delkey" data-id="${k.id}">删除</button>
          </td>
        </tr>
      `).join('')}</tbody>
    </table>` : '<div class="empty"><div class="big">🔑</div>还没有中心密钥，点右上角新建一把</div>'

  $('#key-list').querySelectorAll('[data-act]').forEach(btn => {
    btn.onclick = async () => {
      try {
        if (btn.dataset.act === 'toggle') await api(`/hub/keys/${btn.dataset.id}/toggle`, { method: 'POST' })
        else if (btn.dataset.act === 'delkey' && confirm('确定删除这把密钥？使用它的应用会立刻失效')) await api(`/hub/keys/${btn.dataset.id}`, { method: 'DELETE' })
        await refreshAll()
      } catch (e) { toast(e.message, 'err') }
    }
  })
}

function renderLogs() {
  $('#log-list').innerHTML = logs.length ? `
    <table>
      <thead><tr><th>时间</th><th>应用 / 密钥</th><th>模型</th><th>状态</th><th>耗时</th><th>Tokens</th><th>错误</th></tr></thead>
      <tbody>${logs.map(l => `
        <tr>
          <td>${esc(String(l.created_at).slice(0, 19).replace('T', ' '))}</td>
          <td>${esc(l.client_key_name || '—')}</td>
          <td><code>${esc(l.model_name || '—')}</code></td>
          <td><span class="chip ${l.status >= 200 && l.status < 300 ? 'ok' : 'fail'}">${l.status || 'ERR'}</span></td>
          <td>${fmtLatency(l.latency_ms)}</td>
          <td>${(l.prompt_tokens || 0) + (l.completion_tokens || 0)}</td>
          <td class="muted" style="max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l.error || '')}</td>
        </tr>
      `).join('')}</tbody>
    </table>` : '<div class="empty"><div class="big">📡</div>暂无调用记录</div>'
}

function renderIpWhitelist() {
  $('#ip-whitelist-enabled').checked = Boolean(ipWhitelist.enabled)
  $('#ip-current').textContent = ipWhitelist.currentIp || '—'
  const entries = ipWhitelist.entries || []
  $('#ip-rule-list').innerHTML = entries.length ? `
    <table>
      <thead><tr><th>IP / CIDR</th><th>备注</th><th>添加时间</th><th></th></tr></thead>
      <tbody>${entries.map(e => `
        <tr>
          <td><code>${esc(e.rule)}</code></td>
          <td class="muted">${esc(e.note || '—')}</td>
          <td>${esc(String(e.created_at).slice(0, 19).replace('T', ' '))}</td>
          <td style="text-align:right">
            <button class="btn danger sm" data-act="delip" data-id="${esc(e.id)}">删除</button>
          </td>
        </tr>
      `).join('')}</tbody>
    </table>` : '<div class="ip-empty">还没有白名单规则，先点「把当前 IP 加入白名单」或手动添加</div>'
  $('#ip-rule-list').querySelectorAll('[data-act="delip"]').forEach(btn => {
    btn.onclick = async () => {
      if (!confirm('确定删除这条白名单规则？')) return
      try {
        await api(`/hub/ip-whitelist/${btn.dataset.id}`, { method: 'DELETE' })
        await refreshAll(); toast('已删除', 'ok')
      } catch (e) { toast(e.message, 'err') }
    }
  })
}

async function addIpRule(rule, note = '') {
  await api('/hub/ip-whitelist', { method: 'POST', body: JSON.stringify({ rule, note }) })
  await refreshAll()
  toast('已添加白名单', 'ok')
}

// ===== Events =====
$('#login-form').onsubmit = async (e) => {
  e.preventDefault()
  $('#login-error').textContent = ''
  try { await login($('#admin-password').value) }
  catch (err) { $('#login-error').textContent = err.message }
}
$('#btn-logout').onclick = logout
$('#tabs').onclick = (e) => {
  const btn = e.target.closest('.tab')
  if (!btn) return
  currentView = btn.dataset.view
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === btn))
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('hidden', v.id !== `view-${currentView}`))
}
$('#btn-refresh').onclick = () => refreshAll().then(() => toast('已刷新', 'ok')).catch(e => toast(e.message, 'err'))
$('#btn-refresh-logs').onclick = () => refreshAll().then(() => toast('已刷新', 'ok')).catch(e => toast(e.message, 'err'))
$('#btn-create-key').onclick = () => {
  const name = prompt('给这把中心密钥起个名字（例如：MacBook / zen-gitsync）')
  if (!name) return
  api('/hub/keys', { method: 'POST', body: JSON.stringify({ name }) }).then(async (data) => {
    await refreshAll()
    const shown = prompt('密钥已创建，请立即复制保存（只显示一次）：', data.key)
    if (!shown) toast(`密钥已创建：${data.key}`, 'ok')
  }).catch(e => toast(e.message, 'err'))
}
$('#btn-add-model').onclick = () => openAddModal()
$('#btn-test-all').onclick = async () => {
  toast('正在逐个检测…')
  for (const m of models) {
    try { await api(`/ai-model/models/${m.id}/test`, { method: 'POST' }) } catch { /* ignore */ }
  }
  await refreshAll(); toast('检测完成', 'ok')
}
$('#ip-whitelist-enabled').onchange = async (e) => {
  const enabled = e.target.checked
  try {
    await api('/hub/ip-whitelist/toggle', { method: 'POST', body: JSON.stringify({ enabled }) })
    await refreshAll()
    toast(enabled ? '已启用 IP 白名单' : '已关闭 IP 白名单', 'ok')
  } catch (err) {
    e.target.checked = !enabled
    toast(err.message, 'err')
  }
}
$('#btn-add-current-ip').onclick = async () => {
  try {
    const r = await api('/hub/ip-whitelist/current', { method: 'POST' })
    await refreshAll()
    toast(r.existed ? '当前 IP 已在白名单中' : `已添加 ${r.rule}`, 'ok')
  } catch (e) { toast(e.message, 'err') }
}
$('#btn-add-ip-rule').onclick = async () => {
  const rule = $('#ip-rule-input').value.trim()
  if (!rule) return toast('请输入 IP 或 CIDR', 'err')
  try {
    await addIpRule(rule, $('#ip-note-input').value.trim())
    $('#ip-rule-input').value = ''
    $('#ip-note-input').value = ''
  } catch (e) { toast(e.message, 'err') }
}
$('#ip-rule-input').onkeydown = (e) => { if (e.key === 'Enter') $('#btn-add-ip-rule').click() }
$('#btn-sync-import').onclick = async () => {
  try {
    const r = await api('/hub/sync/import', { method: 'POST' })
    toast(`导入 ${r.imported} 个，跳过 ${r.skipped} 个`, 'ok')
    await refreshAll()
  } catch (e) { toast(e.message, 'err') }
}
$('#modal-close').onclick = closeModal
$('#modal').onclick = (e) => { if (e.target === $('#modal')) closeModal() }

if (adminToken) {
  refreshAll().then(() => {
    $('#login').classList.add('hidden')
    $('#console').classList.remove('hidden')
  }).catch(() => logout())
}
