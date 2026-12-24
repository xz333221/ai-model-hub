import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeIp, parseRule, ipMatchesRule, getClientIp, isLoopback } from '../server/ipWhitelist.mjs'

test('normalizeIp 处理 IPv4 映射与非法输入', () => {
  assert.equal(normalizeIp('1.2.3.4'), '1.2.3.4')
  assert.equal(normalizeIp('::ffff:1.2.3.4'), '1.2.3.4')
  assert.equal(normalizeIp('2001:db8::1'), '2001:db8::1')
  assert.equal(normalizeIp('not-an-ip'), '')
  assert.equal(normalizeIp(''), '')
})

test('parseRule 校验单个 IP 与 CIDR', () => {
  assert.deepEqual(parseRule('1.2.3.4'), { ip: '1.2.3.4', family: 4, prefix: 32, text: '1.2.3.4' })
  assert.deepEqual(parseRule('1.2.3.0/24'), { ip: '1.2.3.0', family: 4, prefix: 24, text: '1.2.3.0/24' })
  assert.equal(parseRule('1.2.3.4/33'), null)
  assert.equal(parseRule('1.2.3.4/abc'), null)
  assert.equal(parseRule('1.2.3.999'), null)
  assert.equal(parseRule(''), null)
  assert.equal(parseRule('1.2.3.4/24/1'), null)
})

test('ipMatchesRule 匹配 IPv4 / IPv6 / CIDR', () => {
  assert.equal(ipMatchesRule('1.2.3.4', '1.2.3.4'), true)
  assert.equal(ipMatchesRule('1.2.3.5', '1.2.3.4'), false)
  assert.equal(ipMatchesRule('1.2.3.200', '1.2.3.0/24'), true)
  assert.equal(ipMatchesRule('1.2.4.1', '1.2.3.0/24'), false)
  assert.equal(ipMatchesRule('10.0.0.5', '10.0.0.0/8'), true)
  assert.equal(ipMatchesRule('11.0.0.5', '10.0.0.0/8'), false)
  assert.equal(ipMatchesRule('2001:db8::abcd', '2001:db8::/32'), true)
  assert.equal(ipMatchesRule('2001:db9::1', '2001:db8::/32'), false)
  assert.equal(ipMatchesRule('::1', '::1'), true)
  assert.equal(ipMatchesRule('1.2.3.4', 'bad-rule'), false)
})

test('getClientIp 优先 X-Real-IP，其次 XFF，最后 socket', () => {
  assert.equal(getClientIp({ headers: { 'x-real-ip': '9.9.9.9' }, socket: { remoteAddress: '127.0.0.1' } }), '9.9.9.9')
  assert.equal(getClientIp({ headers: { 'x-forwarded-for': '8.8.8.8, 1.1.1.1' }, socket: { remoteAddress: '127.0.0.1' } }), '8.8.8.8')
  assert.equal(getClientIp({ headers: {}, socket: { remoteAddress: '::ffff:127.0.0.1' } }), '127.0.0.1')
  assert.equal(isLoopback('127.0.0.1'), true)
  assert.equal(isLoopback('::1'), true)
  assert.equal(isLoopback('8.8.8.8'), false)
})
