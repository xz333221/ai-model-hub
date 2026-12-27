// 我的 AI · 聊天主区：消息气泡、Markdown 渲染、SSE 流式逐字显示、停止生成。
import { defineComponent, ref, computed, onMounted, onBeforeUnmount, nextTick } from '/vendor/vue.esm-browser.prod.js'
import { myApi, myAuth } from './api.js'
import { toast } from '../core.js'
import { Icon, Empty } from '../ui.js'
import { renderMarkdown, renderPlain } from './markdown.js'

let msgSeq = 0
const genId = prefix => `${prefix}-${Date.now()}-${++msgSeq}`

export const ChatView = defineComponent({
  name: 'ChatView',
  components: { Icon, Empty },
  props: {
    device: { type: Object, required: true },
    sessionId: { type: String, default: '' },
    projectPath: { type: String, default: '' },
    title: { type: String, default: '会话' },
  },
  emits: ['back', 'created'],
  setup(props, { emit }) {
    const messages = ref([])
    const currentSessionId = ref(props.sessionId || '')
    const chatTitle = ref(props.title || '会话')
    const loading = ref(false)
    const streaming = ref(false)
    const statusText = ref('')
    const input = ref('')
    const errorMsg = ref('')
    const scroller = ref(null)
    const textarea = ref(null)
    let controller = null
    let raf = null

    // 消息头像：助手用内置 logo，用户用账号首字母（账号没有头像字段）
    const userAccount = computed(() => String(myAuth.user?.account || ''))
    const userInitial = computed(() => (userAccount.value.trim().slice(0, 1) || '我').toUpperCase())

    function scrollBottom() {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = null
        const el = scroller.value
        if (el) el.scrollTop = el.scrollHeight
      })
    }
    function jumpBottom() {
      nextTick(() => {
        const el = scroller.value
        if (el) el.scrollTop = el.scrollHeight
      })
    }

    async function loadHistory() {
      if (!props.sessionId) return
      loading.value = true
      errorMsg.value = ''
      try {
        const data = await myApi(`/user/devices/${props.device.id}/sessions/${encodeURIComponent(props.sessionId)}`)
        const sess = data.session || {}
        currentSessionId.value = sess.id || props.sessionId
        if (sess.title) chatTitle.value = sess.title
        messages.value = (data.messages || []).map(m => ({
          id: m.id || genId('m'),
          role: m.role === 'user' ? 'user' : 'assistant',
          content: String(m.content ?? ''),
        }))
        jumpBottom()
      } catch (e) {
        if (e.status === 503) errorMsg.value = '设备不在线，请确认电脑上的 g ai 已启动并已连接。'
        else if (e.status !== 401) errorMsg.value = e.message
      } finally {
        loading.value = false
      }
    }

    function handleEvent(ev, idx) {
      const m = messages.value[idx]
      if (!m) return
      switch (ev.type) {
        case 'delta':
          if (typeof ev.text === 'string') {
            m.content += ev.text
            scrollBottom()
          }
          break
        case 'message': {
          const mm = ev.message || {}
          if (typeof mm.content === 'string' && mm.content) m.content = mm.content
          if (mm.id) m.id = mm.id
          scrollBottom()
          break
        }
        case 'status':
          statusText.value = ev.text || (ev.status === 'thinking' ? '正在思考…' : ev.status === 'done' ? '' : (ev.status || ''))
          break
        case 'error':
          if (!m.content) { m.error = true; m.content = ev.message || '生成失败' }
          toast(ev.message || '生成失败', 'bad')
          break
        case 'result': {
          const d = ev.data || {}
          if (d.sessionId && !currentSessionId.value) {
            // 新建会话第一次拿到 id：通知外层刷新会话列表（宽屏下会话栏一直在）
            currentSessionId.value = d.sessionId
            emit('created', d.sessionId)
          } else if (d.sessionId) {
            currentSessionId.value = d.sessionId
          }
          if (d.session?.title) chatTitle.value = d.session.title
          if (d.message?.content && !m.content) m.content = d.message.content
          if (d.message?.id) m.id = d.message.id
          scrollBottom()
          break
        }
        default:
      }
    }

    async function send() {
      const text = input.value.trim()
      if (!text || streaming.value) return
      input.value = ''
      errorMsg.value = ''
      messages.value.push({ id: genId('u'), role: 'user', content: text })
      const idx = messages.value.length
      messages.value.push({ id: genId('a'), role: 'assistant', content: '', streaming: true })
      streaming.value = true
      statusText.value = ''
      jumpBottom()

      const ac = new AbortController()
      controller = ac
      const body = { text }
      if (currentSessionId.value) body.sessionId = currentSessionId.value
      else if (props.projectPath) body.projectPath = props.projectPath

      try {
        const res = await fetch(`/api/user/devices/${props.device.id}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(body),
          signal: ac.signal,
        })
        const ct = res.headers.get('content-type') || ''
        if (!res.ok || !ct.includes('text/event-stream')) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.message || `请求失败 (${res.status})`)
        }
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buf = ''
        let done = false
        while (!done) {
          const { value, done: rd } = await reader.read()
          if (rd) break
          buf += decoder.decode(value, { stream: true })
          let sep
          while ((sep = buf.indexOf('\n\n')) >= 0) {
            const frame = buf.slice(0, sep)
            buf = buf.slice(sep + 2)
            let payload = null
            for (const line of frame.split('\n')) {
              if (line.startsWith('data:')) {
                const piece = line.slice(5).trimStart()
                payload = payload == null ? piece : `${payload}\n${piece}`
              }
            }
            if (payload == null) continue
            if (payload.trim() === '[DONE]') { done = true; break }
            let ev
            try { ev = JSON.parse(payload) } catch { continue }
            handleEvent(ev, idx)
          }
        }
      } catch (e) {
        const m = messages.value[idx]
        if (e.name === 'AbortError') {
          if (m) m.stopped = true
          myApi(`/user/devices/${props.device.id}/abort`, {
            method: 'POST',
            body: currentSessionId.value ? { sessionId: currentSessionId.value } : {},
          }).catch(() => {})
        } else {
          if (m && !m.content) {
            m.error = true
            m.content = e.status === 503 ? '设备不在线，请确认电脑上的 g ai 已连接。' : `生成失败：${e.message}`
          } else {
            toast(e.message, 'bad')
          }
        }
      } finally {
        if (controller === ac) controller = null
        streaming.value = false
        statusText.value = ''
        const m = messages.value[idx]
        if (m) {
          m.streaming = false
          if (m.stopped && !m.content) m.content = '（已停止生成）'
        }
        jumpBottom()
      }
    }

    function stop() {
      if (!streaming.value) return
      try { controller?.abort() } catch { /* ignore */ }
    }

    function onKeydown(e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault()
        send()
      }
    }

    onMounted(() => {
      if (props.sessionId) loadHistory()
      else {
        currentSessionId.value = ''
        chatTitle.value = '新会话'
      }
    })
    onBeforeUnmount(() => {
      if (raf) cancelAnimationFrame(raf)
      try { controller?.abort() } catch { /* ignore */ }
    })

    return {
      messages, currentSessionId, chatTitle, loading, streaming, statusText, input, errorMsg,
      scroller, textarea, renderMarkdown, renderPlain, send, stop, onKeydown, loadHistory,
      userAccount, userInitial,
    }
  },
  template: `
    <div class="my-chat">
      <header class="my-chat-head">
        <button class="icon-btn only-narrow" title="返回会话列表" @click="$emit('back')"><Icon name="back" :size="18"/></button>
        <div class="my-title">
          <strong class="truncate">{{ chatTitle }}</strong>
          <span class="dim small truncate">{{ device.name }}<template v-if="projectPath"> · {{ projectPath }}</template></span>
        </div>
        <span class="pill" :class="device.online ? 'ok' : 'idle'"><i class="dot"></i>{{ device.online ? '在线' : '离线' }}</span>
      </header>

      <div ref="scroller" class="chat-scroll">
        <div v-if="loading" class="empty"><p class="dim">正在加载会话…</p></div>
        <div v-else-if="errorMsg" class="my-banner bad chat-banner">
          <Icon name="warn" :size="15"/><span>{{ errorMsg }}</span>
          <button class="hbtn ghost xs" @click="loadHistory">重试</button>
        </div>
        <Empty v-else-if="!messages.length" icon="chat"
               :title="sessionId ? '这个会话还没有消息' : '开始新会话'"
               :hint="projectPath ? '直接输入消息发送，设备端会继续对话' : '输入消息发送即可'"/>
        <div v-else class="chat-messages">
          <div v-for="(m, i) in messages" :key="m.id || i" class="msg-row" :class="m.role">
            <span v-if="m.role === 'assistant'" class="msg-ava assistant" aria-hidden="true">
              <img src="/assets/logo.svg" alt="" width="18" height="18"/>
            </span>
            <div class="msg-bubble" :class="{ error: m.error, streaming: m.streaming, stopped: m.stopped }">
              <div v-if="m.role === 'assistant'" class="md" v-html="renderMarkdown(m.content)"></div>
              <div v-else class="msg-plain" v-html="renderPlain(m.content)"></div>
              <span v-if="m.streaming && !m.content" class="typing">正在思考<i></i><i></i><i></i></span>
            </div>
            <span v-if="m.role !== 'assistant'" class="msg-ava user" :title="userAccount" aria-hidden="true">{{ userInitial }}</span>
          </div>
          <div v-if="statusText" class="chat-status dim small">{{ statusText }}</div>
        </div>
      </div>

      <footer class="chat-composer">
        <div class="composer-inner">
          <div class="composer-box">
            <textarea ref="textarea" v-model="input" class="chat-input" rows="1"
                      placeholder="发消息…" enterkeyhint="send" @keydown="onKeydown"></textarea>
            <button v-if="streaming" class="hbtn danger stop-btn" @click="stop" title="停止生成">
              <Icon name="stop" :size="13"/>停止
            </button>
            <button v-else class="hbtn primary send-btn" :disabled="!input.trim()" @click="send" title="发送">
              <Icon name="send" :size="15"/>
            </button>
          </div>
          <p class="dim small composer-hint">Enter 发送，Shift+Enter 换行</p>
        </div>
      </footer>
    </div>
  `,
})
