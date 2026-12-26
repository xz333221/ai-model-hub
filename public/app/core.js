// 前端基础设施：状态、API 客户端、格式化、图标、提示条。
import { reactive } from '/vendor/vue.esm-browser.prod.js'

export const state = reactive({
  ready: false,
  loggedIn: false,
  session: null,
  view: 'overview',
  loading: 0,
  models: [],
  plans: [],
  keys: [],
  logs: { total: 0, logs: [] },
  whitelist: { enabled: false, entries: [], currentIp: '' },
  overview: null,
  toasts: [],
})

const TOKEN_KEY = 'hub_admin_token'
export const auth = {
  get token() { return sessionStorage.getItem(TOKEN_KEY) || '' },
  set token(v) { v ? sessionStorage.setItem(TOKEN_KEY, v) : sessionStorage.removeItem(TOKEN_KEY) },
}

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

export async function api(path, { method = 'GET', body, query } = {}) {
  state.loading += 1
  try {
    const url = new URL(`/api${path}`, location.origin)
    if (query) for (const [k, v] of Object.entries(query)) if (v !== '' && v != null) url.searchParams.set(k, v)
    const res = await fetch(url, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(auth.token ? { 'x-admin-token': auth.token } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
    const text = await res.text()
    let data = {}
    try { data = text ? JSON.parse(text) : {} } catch { data = { message: text.slice(0, 200) } }
    if (res.status === 401) {
      auth.token = ''
      state.loggedIn = false
      throw new ApiError(data.message || '登录已过期，请重新登录', 401, data)
    }
    if (!res.ok) throw new ApiError(data.message || data?.error?.message || `请求失败 (${res.status})`, res.status, data)
    return data
  } finally {
    state.loading -= 1
  }
}

let toastSeq = 0
export function toast(message, kind = 'ok', ttl = 3600) {
  const id = ++toastSeq
  state.toasts.push({ id, message, kind })
  setTimeout(() => {
    const i = state.toasts.findIndex(t => t.id === id)
    if (i >= 0) state.toasts.splice(i, 1)
  }, ttl)
}

export const fmt = {
  latency(ms) {
    if (ms == null || !Number.isFinite(Number(ms))) return '—'
    const n = Number(ms)
    return n >= 1000 ? `${(n / 1000).toFixed(2)}s` : `${Math.round(n)}ms`
  },
  num(n) {
    if (n == null) return '—'
    return Number(n).toLocaleString('zh-CN')
  },
  compact(n) {
    const v = Number(n || 0)
    if (v >= 1e8) return `${(v / 1e8).toFixed(1)}亿`
    if (v >= 1e4) return `${(v / 1e4).toFixed(1)}万`
    return String(v)
  },
  time(iso) {
    if (!iso) return '—'
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return iso
    const pad = n => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  },
  ago(iso) {
    if (!iso) return '从未'
    const diff = Date.now() - Date.parse(iso)
    if (Number.isNaN(diff)) return iso
    if (diff < 60_000) return '刚刚'
    if (diff < 3600_000) return `${Math.floor(diff / 60_000)} 分钟前`
    if (diff < 86400_000) return `${Math.floor(diff / 3600_000)} 小时前`
    return `${Math.floor(diff / 86400_000)} 天前`
  },
  host(endpoint) {
    try { return new URL(endpoint).host } catch { return endpoint || '' }
  },
}

export function providerGlyph(endpoint) {
  const host = fmt.host(endpoint).toLowerCase()
  const table = [
    [/volces|ark/, '火'], [/minimax/, 'M'], [/deepseek/, 'D'], [/agnes/, 'A'],
    [/open-design|opendesign/, 'O'], [/baidubce|qianfan/, '百'], [/openai/, 'G'],
    [/anthropic/, 'C'], [/moonshot|kimi/, 'K'], [/bigmodel|zhipu/, '智'], [/dashscope|aliyun/, 'Q'],
    [/openrouter/, 'R'], [/silicon/, 'S'], [/workbuddy|127\.0\.0\.1|localhost/, 'W'],
  ]
  for (const [re, glyph] of table) if (re.test(host)) return glyph
  return (host[0] || '?').toUpperCase()
}

export function providerName(endpoint) {
  const host = fmt.host(endpoint).toLowerCase()
  if (host.includes('token-plan') && /aliyun/.test(host)) return '阿里云百炼 Token Plan'
  if (host.startsWith('coding.dashscope')) return '阿里云百炼 Coding Plan'
  const table = [
    [/volces|ark/, '火山方舟'], [/minimax/, 'MiniMax'], [/deepseek/, 'DeepSeek'], [/agnes/, 'Agnes AI'],
    [/open-design|opendesign/, 'OpenDesign'], [/baidubce|qianfan/, '百度千帆'], [/openai/, 'OpenAI'],
    [/anthropic/, 'Anthropic'], [/moonshot|kimi/, 'Moonshot'], [/bigmodel|zhipu/, '智谱'],
    [/dashscope|aliyun/, '阿里百炼'], [/openrouter/, 'OpenRouter'], [/127\.0\.0\.1|localhost/, '本地 / 桥接'],
  ]
  for (const [re, name] of table) if (re.test(host)) return name
  return fmt.host(endpoint) || '未知供应商'
}

// 供应商 logo（@lobehub/icons-static-png dark 变体）按 hostname 映射
const PROVIDER_ICONS = {
  'api.openai.com': 'openai',
  'api.anthropic.com': 'claude-color',
  'api.deepseek.com': 'deepseek-color',
  'generativelanguage.googleapis.com': 'gemini-color',
  'api.x.ai': 'grok',
  'api.llama-api.com': 'meta-color',
  'integrate.api.nvidia.com': 'nvidia-color',
  'api.mistral.ai': 'mistral-color',
  'api.minimaxi.com': 'minimax-color',
  'api.minimax.chat': 'minimax-color',
  'api.moonshot.cn': 'kimi-color',
  'open.bigmodel.cn': 'zhipu-color',
  'dashscope.aliyuncs.com': 'qwen-color',
  'coding.dashscope.aliyuncs.com': 'qwen-color',
  'token-plan.cn-beijing.maas.aliyuncs.com': 'qwen-color',
  'qianfan.baidubce.com': 'baidu-color',
  'api.cohere.com': 'cohere-color',
  'api.groq.com': 'groq',
  'api.together.xyz': 'together-color',
  'openrouter.ai': 'openrouter',
  'opencode.ai': 'opencode',
  'api.commandcode.ai': 'commandcode',
  'apihub.agnes-ai.com': 'https://www.agnes-ai.com/images/logo-icon.png',
  'ark.cn-beijing.volces.com': 'volcengine-color',
}
export function providerIconForEndpoint(endpoint) {
  const host = fmt.host(endpoint).toLowerCase().replace(/:\d+$/, '')
  const icon = PROVIDER_ICONS[host]
  if (!icon) return ''
  if (/^https?:/.test(icon)) return icon
  return `https://cdn.jsdelivr.net/npm/@lobehub/icons-static-png/dark/${icon}.png`
}

export const icons = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  cpu: 'M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M7 7h10v10H7z',
  wallet: 'M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2h2v6h-2v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM17 12h.01',
  key: 'M15 7a4 4 0 1 1-3.9 5H9l-2 2H5v-2l-1-1v-2h3l2-2a4 4 0 0 1 6-2z',
  pulse: 'M3 12h4l2-6 4 12 3-8 1 2h4',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7.5 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3 14.6H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 7.5l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 3.6V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1.3z',
  plus: 'M12 5v14M5 12h14',
  refresh: 'M20 11a8 8 0 1 0 2 5M20 4v6h-6',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  check: 'M20 6L9 17l-5-5',
  x: 'M18 6L6 18M6 6l12 12',
  copy: 'M9 9h10v10H9zM5 15H4V4h11v1',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  star: 'M12 3l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18l-5.9 3 1.2-6.5L2.5 9.9 9.1 9z',
  search: 'M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.3-4.3',
  down: 'M6 9l6 6 6-6',
  link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
  warn: 'M12 3l10 18H2zM12 10v5M12 18v.01',
  clock: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 7v5l3 2',
  sync: 'M4 4v6h6M20 20v-6h-6M20 9a8 8 0 0 0-14.5-3M4 15a8 8 0 0 0 14.5 3',
  device: 'M4 5h16v10H4zM8 19h8M12 15v4',
  back: 'M19 12H5M11 18l-6-6 6-6',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
  stop: 'M6 6h12v12H6z',
  chat: 'M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z',
  phone: 'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
}
