// 「我的 AI」前端 API 客户端与登录态。
import { reactive } from '/vendor/vue.esm-browser.prod.js'

export const myAuth = reactive({
  ready: false,
  user: null,
})

export async function myApi(path, { method = 'GET', body, signal } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
    credentials: 'same-origin',
  })
  const text = await res.text()
  let data = {}
  try { data = text ? JSON.parse(text) : {} } catch { data = { message: text.slice(0, 200) } }
  if (!res.ok) {
    if (res.status === 401 && path !== '/auth/login' && path !== '/auth/register') myAuth.user = null
    const err = new Error(data.message || data?.error?.message || `请求失败 (${res.status})`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export async function loadMe() {
  try {
    const data = await myApi('/auth/me')
    myAuth.user = data.user
  } catch {
    myAuth.user = null
  } finally {
    myAuth.ready = true
  }
}
