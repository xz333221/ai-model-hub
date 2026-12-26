// 设备长连接中继：设备（zen-gitsync）主动出站连到 /ws/device?token=...
// hub 把浏览器请求包装成 {type:'req'} 发给设备，逐条转发 stream 事件，等待 res。
// 协议文档见 docs/device-relay-protocol.md（zen-gitsync 按此实现设备端）。
import { randomBytes } from 'node:crypto'
import { WebSocketServer } from 'ws'

export class RelayError extends Error {
  constructor(message, status = 502, code = '') {
    super(message)
    this.name = 'RelayError'
    this.status = status
    if (code) this.code = code
  }
}

const WS_OPEN = 1

export function createRelay({
  userStore,
  requestTimeoutMs = 60_000,
  pingIntervalMs = 30_000,
  pongTimeoutMs = 60_000,
} = {}) {
  /** deviceId -> { ws, pending: Map<id, {resolve,reject,timer,onStream}>, lastPongAt, lastPingAt, connectedAt } */
  const connections = new Map()
  let seq = 0
  // 服务关闭/数据库已关闭时忽略记账类写入，避免断开回调里抛错
  const safe = fn => { try { fn() } catch { /* ignore */ } }

  function send(ws, obj) {
    if (ws.readyState === WS_OPEN) {
      try { ws.send(JSON.stringify(obj)) } catch { /* 连接刚好断开 */ }
    }
  }

  function rejectAllPending(conn, message, status = 503) {
    for (const [, p] of conn.pending) {
      clearTimeout(p.timer)
      p.reject(new RelayError(message, status, 'device_disconnected'))
    }
    conn.pending.clear()
  }

  function isOnline(deviceId) {
    const conn = connections.get(String(deviceId))
    return Boolean(conn && conn.ws.readyState === WS_OPEN)
  }

  function removeConnection(deviceId, conn) {
    if (connections.get(deviceId) === conn) connections.delete(deviceId)
    safe(() => userStore.touchDevice(deviceId))
  }

  function handleMessage(conn, raw) {
    let msg
    try { msg = JSON.parse(String(raw)) } catch { return }
    if (!msg || typeof msg !== 'object') return
    const { deviceId } = conn

    switch (msg.type) {
      case 'pong':
        conn.lastPongAt = Date.now()
        return
      case 'ping':
        send(conn.ws, { type: 'pong', ts: Date.now() })
        return
      case 'hello': {
        conn.lastPongAt = Date.now()
        if (msg.device && typeof msg.device === 'object') {
          safe(() => userStore.updateDeviceMeta(deviceId, {
            name: msg.device.name, platform: msg.device.platform,
            version: msg.device.version, hostname: msg.device.hostname,
          }))
        }
        safe(() => userStore.touchDevice(deviceId))
        return
      }
      case 'stream': {
        const p = conn.pending.get(msg.id)
        if (!p) return
        conn.lastPongAt = Date.now()
        if (msg.event !== undefined && typeof p.onStream === 'function') {
          try { p.onStream(msg.event) } catch { /* 浏览器侧已断开等，忽略 */ }
        }
        return
      }
      case 'res': {
        const p = conn.pending.get(msg.id)
        if (!p) return
        conn.pending.delete(msg.id)
        clearTimeout(p.timer)
        conn.lastPongAt = Date.now()
        if (msg.ok) {
          p.resolve(msg.data ?? null)
        } else {
          const status = Number(msg.error?.status)
          p.reject(new RelayError(
            String(msg.error?.message || '设备端处理失败'),
            Number.isFinite(status) && status >= 400 && status <= 599 ? status : 502,
            String(msg.error?.code || ''),
          ))
        }
        return
      }
      default:
    }
  }

  function handleConnection(ws, device) {
    const deviceId = device.id
    const old = connections.get(deviceId)
    if (old) {
      // 同一设备重新连接：断开旧连接并让旧请求失败
      rejectAllPending(old, '设备已重新连接', 503)
      try { old.ws.terminate() } catch { /* ignore */ }
    }
    const conn = {
      deviceId, ws, pending: new Map(),
      connectedAt: Date.now(), lastPongAt: Date.now(), lastPingAt: 0,
    }
    connections.set(deviceId, conn)
    safe(() => userStore.touchDevice(deviceId))
    if (device.platform || device.version || device.hostname) {
      safe(() => userStore.updateDeviceMeta(deviceId, {
        platform: device.platform, version: device.version, hostname: device.hostname,
      }))
    }

    ws.on('message', raw => handleMessage(conn, raw))
    ws.on('close', () => {
      removeConnection(deviceId, conn)
      rejectAllPending(conn, '设备连接已断开', 503)
    })
    ws.on('error', () => {
      try { ws.terminate() } catch { /* ignore */ }
    })
  }

  function attach(server) {
    const wss = new WebSocketServer({ noServer: true })
    server.on('upgrade', (req, socket, head) => {
      let url
      try { url = new URL(req.url, 'http://localhost') } catch { socket.destroy(); return }
      if (url.pathname !== '/ws/device') { socket.destroy(); return }
      const token = url.searchParams.get('token')
        || String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim()
      let device = null
      try { device = token ? userStore.findDeviceByToken(token) : null } catch { device = null }
      if (!device) {
        socket.write('HTTP/1.1 401 Unauthorized\r\nContent-Type: application/json\r\nConnection: close\r\n\r\n{"message":"设备令牌无效"}')
        socket.destroy()
        return
      }
      wss.handleUpgrade(req, socket, head, ws => handleConnection(ws, device))
    })
    return wss
  }

  function request(deviceId, method, params = {}, { onStream, timeoutMs = requestTimeoutMs } = {}) {
    const conn = connections.get(String(deviceId))
    if (!conn || conn.ws.readyState !== WS_OPEN) {
      return Promise.reject(new RelayError('设备不在线', 503, 'device_offline'))
    }
    const id = `r${++seq}-${randomBytes(4).toString('hex')}`
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (conn.pending.get(id)?.timer !== timer) return
        conn.pending.delete(id)
        reject(new RelayError('设备响应超时', 504, 'device_timeout'))
      }, timeoutMs)
      timer.unref?.()
      conn.pending.set(id, { resolve, reject, timer, onStream })
      send(conn.ws, { type: 'req', id, method, params: params ?? {} })
    })
  }

  /** 主动断开指定设备（解绑时调用），返回是否原本在线 */
  function disconnect(deviceId) {
    const id = String(deviceId)
    const conn = connections.get(id)
    if (!conn) return false
    connections.delete(id)
    rejectAllPending(conn, '设备已解绑', 503)
    try { conn.ws.terminate() } catch { /* ignore */ }
    return true
  }

  // 心跳：每 30s 发 {type:'ping'}，60s 未收到 pong 则断开并 reject 挂起请求
  const tick = () => {
    const nowMs = Date.now()
    for (const [deviceId, conn] of connections) {
      if (nowMs - conn.lastPongAt > pongTimeoutMs) {
        connections.delete(deviceId)
        rejectAllPending(conn, '设备心跳超时', 503)
        try { conn.ws.terminate() } catch { /* ignore */ }
        safe(() => userStore.touchDevice(deviceId))
        continue
      }
      if (nowMs - conn.lastPingAt >= pingIntervalMs) {
        conn.lastPingAt = nowMs
        send(conn.ws, { type: 'ping' })
      }
    }
  }
  const timer = setInterval(tick, Math.max(25, Math.min(1000, Math.floor(pingIntervalMs / 2))))
  timer.unref?.()

  function close() {
    clearInterval(timer)
    for (const [deviceId, conn] of connections) {
      connections.delete(deviceId)
      rejectAllPending(conn, '服务关闭', 503)
      try { conn.ws.terminate() } catch { /* ignore */ }
    }
  }

  return { attach, request, isOnline, disconnect, close, connections }
}
