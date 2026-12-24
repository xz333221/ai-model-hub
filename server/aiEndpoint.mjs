// 统一构造 OpenAI 兼容请求（与 zen-gitsync/src/utils/aiEndpoint.js 同口径）。
export const AI_USER_AGENT = 'ai-model-hub/1.0.0'

export function normalizeBaseURL(baseURL) {
  let s = String(baseURL || '').trim()
  if (!s) return ''
  s = s.replace(/\/+$/, '')
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`
  return s
}

export function buildAiChatRequest({ baseURL, model, apiKey }) {
  const base = normalizeBaseURL(baseURL)
  if (!base) throw new Error('未配置接口地址')
  return {
    url: `${base}/chat/completions`,
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': AI_USER_AGENT,
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
  }
}
