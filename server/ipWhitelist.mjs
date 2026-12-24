// IP 白名单：IP / CIDR 校验与匹配，以及客户端真实 IP 的提取。
// 链路：公网 → 转发机（nginx 设置 X-Real-IP=真实客户端 IP）→ 本机 nginx（原样透传 X-Real-IP）→ hub。

import { isIP } from 'node:net'

/** 去掉 IPv4-mapped IPv6 前缀、方括号，返回规范化 IP 字符串（不合法返回 ''） */
export function normalizeIp(raw) {
  let s = String(raw || '').trim()
  if (!s) return ''
  if (s.startsWith('[') && s.includes(']')) s = s.slice(1, s.indexOf(']'))
  // ::ffff:1.2.3.4 → 1.2.3.4
  const m = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(s)
  if (m) s = m[1]
  if (s.includes('%')) s = s.slice(0, s.indexOf('%')) // 去掉 scope id
  return isIP(s) ? s : ''
}

/** IPv4 → 32 位无符号整数；非 IPv4 返回 null */
function ipv4ToInt(ip) {
  const parts = ip.split('.')
  if (parts.length !== 4) return null
  let n = 0
  for (const p of parts) {
    const v = Number(p)
    if (!Number.isInteger(v) || v < 0 || v > 255) return null
    n = (n * 256) + v
  }
  return n >>> 0
}

/** IPv6 → 128 位 BigInt；非 IPv6 返回 null */
function ipv6ToBigInt(ip) {
  if (isIP(ip) !== 6) return null
  let s = ip.toLowerCase()
  // 内嵌 IPv4 尾部（::ffff:1.2.3.4 已在 normalizeIp 处理，但这里仍兜底）
  if (s.includes('.')) {
    const lastColon = s.lastIndexOf(':')
    const v4 = s.slice(lastColon + 1)
    const n = ipv4ToInt(v4)
    if (n === null) return null
    s = `${s.slice(0, lastColon + 1)}${(n >>> 16).toString(16)}:${(n & 0xffff).toString(16)}`
  }
  const halves = s.split('::')
  if (halves.length > 2) return null
  const head = halves[0] ? halves[0].split(':') : []
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : []
  const fill = 8 - head.length - tail.length
  if (fill < 0) return null
  const groups = [...head, ...Array(fill).fill('0'), ...tail]
  let n = 0n
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/i.test(g)) return null
    n = (n << 16n) | BigInt(parseInt(g, 16))
  }
  return n
}

/** 校验并解析一条规则（单个 IP 或 CIDR）。不合法返回 null。 */
export function parseRule(rule) {
  const s = String(rule || '').trim()
  if (!s) return null
  const [addr, prefixText, extra] = s.split('/')
  if (extra !== undefined) return null
  const ip = normalizeIp(addr)
  if (!ip) return null
  const family = isIP(ip)
  const maxBits = family === 4 ? 32 : 128
  let prefix = maxBits
  if (prefixText !== undefined) {
    if (!/^\d+$/.test(prefixText)) return null
    prefix = Number(prefixText)
    if (prefix < 0 || prefix > maxBits) return null
  }
  return { ip, family, prefix, text: prefixText === undefined ? ip : `${ip}/${prefix}` }
}

/** ip 是否落在 rule（单 IP 或 CIDR）内 */
export function ipMatchesRule(ip, rule) {
  const parsedIp = parseRule(ip)
  const parsedRule = parseRule(rule)
  if (!parsedIp || !parsedRule) return false
  if (parsedIp.family !== parsedRule.family) return false
  if (parsedIp.family === 4) {
    const a = ipv4ToInt(parsedIp.ip)
    const b = ipv4ToInt(parsedRule.ip)
    if (a === null || b === null) return false
    if (parsedRule.prefix === 0) return true
    const mask = parsedRule.prefix === 32 ? 0xffffffff : (~((1 << (32 - parsedRule.prefix)) - 1)) >>> 0
    return (a & mask) === (b & mask)
  }
  const a = ipv6ToBigInt(parsedIp.ip)
  const b = ipv6ToBigInt(parsedRule.ip)
  if (a === null || b === null) return false
  if (parsedRule.prefix === 0) return true
  const shift = 128n - BigInt(parsedRule.prefix)
  return (a >> shift) === (b >> shift)
}

/** 从请求里提取真实客户端 IP：X-Real-IP（转发机写入）> X-Forwarded-For 首项 > socket 地址 */
export function getClientIp(req) {
  const realIp = normalizeIp(req.headers['x-real-ip'])
  if (realIp) return realIp
  const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0]
  const fromXff = normalizeIp(xff)
  if (fromXff) return fromXff
  return normalizeIp(req.socket?.remoteAddress || '') || '0.0.0.0'
}

export function isLoopback(ip) {
  const n = normalizeIp(ip)
  if (!n) return false
  return n === '127.0.0.1' || n === '::1' || n.startsWith('127.')
}
