// 连通性探测：返回 { ok, message, status, latencyMs }。
// 与 ai-model-form 的 testModelConnection 同口径，支持 OpenAI chat / Anthropic messages / responses。
import { buildAiChatRequest } from './aiEndpoint.mjs'

const OPENCODE_GO_URL = 'https://opencode.ai/zen/go/v1'
const COMMAND_CODE_URL = 'https://api.commandcode.ai/provider/v1'
const OPENCODE_MESSAGES = new Set(['claude-opus-4.6', 'claude-sonnet-4.6'])

export async function probeModel({ endpoint, modelName, apiKey, timeoutMs = 30000 }) {
  const startedAt = Date.now()
  const withLatency = (result) => ({ ...result, latencyMs: Math.max(0, Date.now() - startedAt) })
  const ep = String(endpoint || '').trim().replace(/\/+$/, '')
  const ac = new AbortController()
  const timer = setTimeout(() => ac.abort(), timeoutMs)

  let url, headers, payload
  try {
    if (ep === OPENCODE_GO_URL || ep === COMMAND_CODE_URL) {
      const family = ep === OPENCODE_GO_URL
        ? (OPENCODE_MESSAGES.has(modelName) ? 'messages' : 'chat')
        : (/^claude-/i.test(modelName) ? 'messages' : 'chat')
      url = `${ep}/${family === 'messages' ? 'messages' : 'chat/completions'}`
      headers = family === 'messages'
        ? { 'x-api-key': apiKey || '', 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' }
        : { Authorization: apiKey ? `Bearer ${apiKey}` : '', 'Content-Type': 'application/json' }
      payload = family === 'messages'
        ? { model: modelName, max_tokens: 1, messages: [{ role: 'user', content: 'hi' }] }
        : { model: modelName, messages: [{ role: 'user', content: 'hi' }], max_tokens: 1, stream: false }
      if (ep === OPENCODE_GO_URL) headers['x-opencode-session'] = randomUUID()
    } else {
      const req = buildAiChatRequest({ baseURL: ep, model: modelName, apiKey })
      url = req.url
      headers = req.headers
      payload = {
        model: modelName,
        messages: [{ role: 'user', content: 'hi' }],
        max_tokens: 1,
        stream: false,
      }
    }
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload), signal: ac.signal })
    clearTimeout(timer)
    if (res.ok) return withLatency({ ok: true, message: '连接成功', status: res.status })
    const raw = await res.text().catch(() => '')
    let err = {}
    try { err = JSON.parse(raw)?.error || {} } catch { /* ignore */ }
    const detail = typeof err?.message === 'string' ? err.message : ''
    const blob = `${err?.code || ''} ${detail}`
    if (res.status === 429 || /rate.?limit|quota|throttl|overload|busy|concurrenc/i.test(blob)) {
      return withLatency({ ok: false, message: `接口限流或额度不足 (${res.status})${detail ? `：${detail}` : ''}`, status: res.status })
    }
    if (res.status === 400 && /unsupported[_\s-]?model|must be called via|is not supported/i.test(blob)) {
      return withLatency({ ok: false, message: `模型 "${modelName}" 在该接口不可用 (400)${detail ? `：${detail}` : ''}`, status: 400 })
    }
    if (res.status === 400) return withLatency({ ok: true, message: '连接成功', status: 400 })
    if (res.status === 401) return withLatency({ ok: false, message: 'API Key 无效或未授权 (401)', status: 401 })
    if (res.status === 403) return withLatency({ ok: false, message: `无访问权限 (403)${detail ? `：${detail}` : ''}`, status: 403 })
    if (res.status === 404) return withLatency({ ok: false, message: `模型 "${modelName}" 不存在 (404)`, status: 404 })
    return withLatency({ ok: false, message: `服务器返回错误: ${res.status}${detail ? `：${detail}` : ''}`, status: res.status })
  } catch (err) {
    clearTimeout(timer)
    if (err?.name === 'AbortError') return withLatency({ ok: false, message: `连接超时 (>${Math.round(timeoutMs / 1000)}s)` })
    return withLatency({ ok: false, message: `连接失败: ${err?.message || err}` })
  }
}

import { randomUUID } from 'node:crypto'
