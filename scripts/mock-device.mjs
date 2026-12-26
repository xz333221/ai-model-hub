// 模拟 zen-gitsync 设备端：绑定（可选）→ 连接 /ws/device → 实现协议方法，用于本机联调。
//
// 用法：
//   node scripts/mock-device.mjs --url http://127.0.0.1:8790 --code K7M2QX9P --name "联调电脑"
//   node scripts/mock-device.mjs --url https://ai.flowdash.cn --token dt_xxx
//
// 协议见 docs/device-relay-protocol.md。
import WebSocket from 'ws'
import { hostname as osHostname } from 'node:os'

function arg(name, fallback = '') {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback
}

const hubUrl = arg('url', process.env.HUB_URL || 'http://127.0.0.1:8790').replace(/\/+$/, '')
const code = arg('code', process.env.HUB_BIND_CODE)
let deviceToken = arg('token', process.env.HUB_DEVICE_TOKEN)
const deviceName = arg('name', 'Mock 设备')
const platform = arg('platform', process.platform)
const version = arg('version', '0.1.0')
const host = arg('hostname', osHostname())

async function bind() {
  const res = await fetch(`${hubUrl}/api/device/bind`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, name: deviceName, platform, version, hostname: host }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || `绑定失败 (${res.status})`)
  console.log(`[mock-device] 绑定成功 deviceId=${data.deviceId}`)
  console.log(`[mock-device] deviceToken=${data.deviceToken}（请保存，仅显示一次）`)
  return data.deviceToken
}

if (!deviceToken) {
  if (!code) {
    console.error('需要 --code <绑定码> 或 --token <设备令牌>')
    process.exit(1)
  }
  deviceToken = await bind()
}

// 内存会话数据
const projects = [
  { path: '/work/demo', name: 'demo', lastActiveAt: new Date().toISOString() },
  { path: '/work/mock', name: 'mock', lastActiveAt: new Date().toISOString() },
]
let seq = 0
const sessions = [
  {
    id: 'mock-session-1',
    title: '欢迎使用 Mock 设备',
    projectPath: '/work/demo',
    projectName: 'demo',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messages: [
      { id: 'm1', role: 'user', content: '你好', createdAt: new Date().toISOString() },
      { id: 'm2', role: 'assistant', content: '你好！我是模拟设备，试着继续聊一句。', createdAt: new Date().toISOString() },
    ],
  },
]
const running = new Map() // sessionId -> { aborted }

function findSession(id) { return sessions.find(s => s.id === id) }

function reply(ws, id, ok, payload) {
  if (ws.readyState !== WebSocket.OPEN) return
  if (ok) ws.send(JSON.stringify({ type: 'res', id, ok: true, data: payload }))
  else ws.send(JSON.stringify({ type: 'res', id, ok: false, error: payload }))
}

async function handleReq(ws, msg) {
  const { id, method } = msg
  const params = msg.params || {}
  const replyOk = data => reply(ws, id, true, data)
  const replyFail = (message, status = 400) => reply(ws, id, false, { message, status })

  switch (method) {
    case 'ping':
      return replyOk({ ts: Date.now() })
    case 'projects.list':
      return replyOk({ projects })
    case 'sessions.list': {
      const q = String(params.q || '').trim().toLowerCase()
      const project = params.project ? String(params.project) : ''
      const limit = Number(params.limit) || 100
      const list = sessions
        .filter(s => !project || s.projectPath === project)
        .filter(s => !q || s.title.toLowerCase().includes(q)
          || s.messages.some(m => String(m.content).toLowerCase().includes(q)))
        .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
        .slice(0, limit)
        .map(({ messages, ...rest }) => ({ ...rest, messageCount: messages.length, preview: messages.at(-1)?.content?.slice(0, 80) || '' }))
      return replyOk({ sessions: list })
    }
    case 'sessions.get': {
      const s = findSession(params.sessionId)
      if (!s) return replyFail('会话不存在', 404)
      const { messages, ...session } = s
      return replyOk({ session, messages })
    }
    case 'sessions.delete': {
      const i = sessions.findIndex(s => s.id === params.sessionId)
      if (i < 0) return replyFail('会话不存在', 404)
      sessions.splice(i, 1)
      return replyOk({ ok: true })
    }
    case 'sessions.update': {
      const s = findSession(params.sessionId)
      if (!s) return replyFail('会话不存在', 404)
      Object.assign(s, params.patch || {}, { updatedAt: new Date().toISOString() })
      const { messages, ...session } = s
      return replyOk({ session })
    }
    case 'abort': {
      const target = params.sessionId ? findSession(params.sessionId) : sessions.find(s => running.has(s.id))
      if (target && running.has(target.id)) running.get(target.id).aborted = true
      return replyOk({ ok: true })
    }
    case 'chat': {
      const text = String(params.text || '').trim()
      if (!text) return replyFail('消息内容不能为空', 400)
      let session = params.sessionId ? findSession(params.sessionId) : null
      if (params.sessionId && !session) return replyFail('会话不存在', 404)
      if (!session) {
        const projectPath = params.projectPath || projects[0].path
        const project = projects.find(p => p.path === projectPath)
        session = {
          id: `mock-session-${++seq}-${Date.now().toString(36)}`,
          title: text.slice(0, 24),
          projectPath,
          projectName: project?.name || projectPath.split(/[\\/]/).pop(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          messages: [],
        }
        sessions.push(session)
      }
      const userMsg = { id: `m-${Date.now()}-u`, role: 'user', content: text, createdAt: new Date().toISOString() }
      session.messages.push(userMsg)
      session.updatedAt = new Date().toISOString()

      const ctrl = { aborted: false }
      running.set(session.id, ctrl)
      const full = `收到：「${text}」。这是 Mock 设备的流式回复，包含一段示例代码：\n\n\`\`\`js\nconsole.log('hello from mock device')\n\`\`\`\n\n可以继续发消息，或点停止生成。`
      const chunks = full.match(/[\s\S]{1,4}/g) || []
      let content = ''
      for (const chunk of chunks) {
        if (ctrl.aborted) break
        content += chunk
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'stream', id, event: { type: 'delta', text: chunk } }))
        }
        await new Promise(r => setTimeout(r, 18))
      }
      running.delete(session.id)
      const assistantMsg = { id: `m-${Date.now()}-a`, role: 'assistant', content, createdAt: new Date().toISOString() }
      session.messages.push(assistantMsg)
      session.updatedAt = new Date().toISOString()
      if (content) ws.send(JSON.stringify({ type: 'stream', id, event: { type: 'message', message: assistantMsg } }))
      return replyOk({
        sessionId: session.id,
        message: assistantMsg,
        session: { id: session.id, title: session.title, projectPath: session.projectPath, projectName: session.projectName },
      })
    }
    default:
      return replyFail(`未知方法: ${method}`, 400)
  }
}

function connect() {
  const wsUrl = `${hubUrl.replace(/^http/, 'ws')}/ws/device?token=${encodeURIComponent(deviceToken)}`
  const ws = new WebSocket(wsUrl)
  ws.on('open', () => {
    console.log(`[mock-device] 已连接 ${hubUrl}（Ctrl+C 退出）`)
    ws.send(JSON.stringify({ type: 'hello', device: { name: deviceName, platform, version, hostname: host, protocolVersion: 1 } }))
  })
  ws.on('message', raw => {
    let msg
    try { msg = JSON.parse(String(raw)) } catch { return }
    if (msg.type === 'ping') return ws.send(JSON.stringify({ type: 'pong' }))
    if (msg.type === 'pong') return
    if (msg.type === 'req') {
      console.log(`[mock-device] req ${msg.method} ${JSON.stringify(msg.params || {})}`)
      handleReq(ws, msg).catch(err => reply(ws, msg.id, false, { message: err.message, status: 500 }))
    }
  })
  ws.on('close', (codeNum, reason) => {
    console.log(`[mock-device] 连接关闭 code=${codeNum} ${String(reason || '')}`)
    if (codeNum === 1006 || codeNum === 1001) setTimeout(connect, 3000)
  })
  ws.on('error', err => console.error(`[mock-device] 连接错误: ${err.message}`))
  ws.on('unexpected-response', (_req, res) => {
    console.error(`[mock-device] 握手失败 HTTP ${res.statusCode}（令牌无效或设备已解绑）`)
    process.exit(1)
  })
}

connect()
