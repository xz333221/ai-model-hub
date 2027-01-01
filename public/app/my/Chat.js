// 我的 AI · 聊天主区：消息列表 / 输入框直接用 g UI 同款 zen-ai-chat-ui 的 ChatContainer，
// 这里只管设备中继的 SSE 流式收发、历史加载、以及上方的 Agent 引擎 / 模型选择。
import { defineComponent, ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { ChatContainer } from 'zen-ai-chat-ui'
import { myApi, myAuth } from './api.js'
import { toast } from '../core.js'
import { Icon } from '../ui.js'

let msgSeq = 0
const genId = prefix => `${prefix}-${Date.now()}-${++msgSeq}`

function userAvatarOf(initial) {
  const ch = String(initial || '我').slice(0, 1) || '我'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5878f5"/><stop offset="1" stop-color="#4767e8"/></linearGradient></defs><rect width="64" height="64" rx="32" fill="url(#g)"/><text x="32" y="43" font-size="30" font-weight="700" font-family="system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif" fill="#ffffff" text-anchor="middle">${ch}</text></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

// ── 图片附件 ──
// 只收图片：相机/相册里的原图常有 3~8MB，直接转 base64 会让一次请求上到十几 MB，
// 既拖慢手机上传，也会撞上 Hub 的 body 上限。所以先在浏览器里把最长边压到 1600px
// 的 webp（压不动 / 压完更大就原样用），再转 dataURL 交给设备端。
const MAX_UPLOAD_COUNT = 4
const SHRINK_EDGE = 1600

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(reader.error || new Error('读取图片失败'))
    reader.readAsDataURL(file)
  })
}

async function shrinkImage(file) {
  try {
    if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') return ''
    const bitmap = await createImageBitmap(file)
    const w0 = bitmap.width || 0
    const h0 = bitmap.height || 0
    if (!w0 || !h0) { bitmap.close?.(); return '' }
    const scale = Math.min(1, SHRINK_EDGE / Math.max(w0, h0))
    // 本来就小：不值得再编码一次（重编码只会更糊）
    if (scale === 1 && file.size <= 1.2 * 1024 * 1024) { bitmap.close?.(); return '' }
    const w = Math.max(1, Math.round(w0 * scale))
    const h = Math.max(1, Math.round(h0 * scale))
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h)
    bitmap.close?.()
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.9))
    if (!blob || blob.size >= file.size) return ''
    return await fileToDataUrl(blob)
  } catch {
    return ''
  }
}

// ChatContainer 的 send 事件里 files 是 [{ id, file, preview? }] → 统一成 { name, type, size, dataUrl }
async function toImageAttachments(files) {
  const out = []
  for (const item of Array.isArray(files) ? files : []) {
    if (out.length >= MAX_UPLOAD_COUNT) break
    const file = item?.file || item
    if (!file || !String(file.type || '').startsWith('image/')) continue
    const dataUrl = (await shrinkImage(file)) || (await fileToDataUrl(file).catch(() => ''))
    if (!/^data:image\/[\w.+-]+;base64,/.test(dataUrl)) continue
    out.push({
      name: String(file.name || `image-${out.length + 1}`),
      type: file.type || '',
      size: Number(file.size) || 0,
      dataUrl,
    })
  }
  return out
}

export const ChatView = defineComponent({
  name: 'ChatView',
  components: { Icon, ChatContainer },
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
    const errorMsg = ref('')
    let controller = null

    // 头像：助手用内置 logo，用户用账号首字母生成的 SVG（账号没有头像字段）
    const userAccount = computed(() => String(myAuth.user?.account || ''))
    const userInitial = computed(() => (userAccount.value.trim().slice(0, 1) || '我').toUpperCase())
    const assistantAvatar = computed(() => '/assets/logo.svg')
    const userAvatar = computed(() => userAvatarOf(userInitial.value))

    // ── Agent 引擎 / 模型选择（数据来自设备端 agent.options）──
    const options = ref({ engines: [], models: [] })
    const optionsReady = ref(false)
    const engine = ref('gai')
    const model = ref('')
    const menu = ref('')               // '' | 'engine' | 'model'
    const menuPos = ref({ top: 0, left: 0, width: 0 })
    const engineWrap = ref(null)
    const modelWrap = ref(null)

    const engineLocked = computed(() => Boolean(currentSessionId.value))
    const engineName = computed(() => options.value.engines.find(e => e.id === engine.value)?.name || 'g ai')
    const modelLabel = computed(() => options.value.models.find(m => m.model === model.value)?.name || model.value)
    const modelTitle = computed(() => (options.value.models.length ? `模型：${modelLabel.value}` : '设备没有返回可选模型'))

    async function loadOptions() {
      try {
        const data = await myApi(`/user/devices/${props.device.id}/agent-options`)
        const engines = Array.isArray(data?.engines) ? data.engines.filter(e => e && e.id) : []
        const models = Array.isArray(data?.models) ? data.models.filter(m => m && m.model) : []
        options.value = { engines, models }
        if (engines.length && !engines.some(e => e.id === engine.value)) engine.value = engines[0].id
        if (models.length) {
          const def = models.find(m => m.isDefault) || models[0]
          model.value = def.model
        }
        optionsReady.value = engines.length > 0
      } catch {
        // 旧版设备端不认识 agent.options（未知方法）或设备离线：静默降级，不显示选择器
        optionsReady.value = false
      }
    }

    function toggleMenu(kind) {
      if (menu.value === kind) { menu.value = ''; return }
      const el = (kind === 'engine' ? engineWrap : modelWrap).value
      const r = el?.getBoundingClientRect()
      const vw = window.innerWidth || 1024
      if (r) {
        const left = Math.max(8, Math.round(r.left))
        const width = Math.min(Math.max(200, Math.round(r.width)), vw - left - 8)
        menuPos.value = { top: Math.round(r.bottom + 6), left, width }
      }
      menu.value = kind
    }
    function onDocMouseDown(e) {
      if (!menu.value) return
      const a = engineWrap.value
      const b = modelWrap.value
      if ((a && a.contains(e.target)) || (b && b.contains(e.target))) return
      menu.value = ''
    }
    function onWinResize() { menu.value = '' }
    function pickEngine(id) {
      if (engineLocked.value) return
      engine.value = id
      menu.value = ''
    }
    function pickModel(m) {
      model.value = m
      menu.value = ''
    }

    // ── 历史加载 ──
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
          status: 'done',
          // 设备端把用户消息里的 image_url 部件还原成附件（preview 是 dataURL），历史里也能看到当时发的图
          ...(Array.isArray(m.attachments) && m.attachments.length ? { attachments: m.attachments } : {}),
        }))
      } catch (e) {
        if (e.status === 503) errorMsg.value = '设备不在线，请确认电脑上的 g ai 已启动并已连接。'
        else if (e.status !== 401) errorMsg.value = e.message
      } finally {
        loading.value = false
      }
    }

    // ── SSE 事件 ──
    function handleEvent(ev, idx) {
      const m = messages.value[idx]
      if (!m) return
      switch (ev.type) {
        case 'delta':
          if (typeof ev.text === 'string') m.content += ev.text
          break
        case 'message': {
          const mm = ev.message || {}
          if (typeof mm.content === 'string' && mm.content) m.content = mm.content
          if (mm.id) m.id = mm.id
          break
        }
        case 'status':
          statusText.value = ev.text || (ev.status === 'thinking' ? '正在思考…' : ev.status === 'done' ? '' : (ev.status || ''))
          break
        case 'error':
          if (!m.content) { m.status = 'error'; m.error = ev.message || '生成失败'; m.content = ev.message || '生成失败' }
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
          break
        }
        default:
      }
    }

    async function send(text, attachments = []) {
      const t = String(text || '').trim()
      const atts = Array.isArray(attachments) ? attachments : []
      if ((!t && !atts.length) || streaming.value) return
      errorMsg.value = ''
      messages.value.push({
        id: genId('u'),
        role: 'user',
        content: t,
        status: 'done',
        ...(atts.length ? {
          attachments: atts.map((a, i) => ({
            id: genId('att') + '-' + i,
            name: a.name || 'image',
            size: a.size || 0,
            type: a.type || 'image/*',
            preview: a.dataUrl,
          })),
        } : {}),
      })
      const idx = messages.value.length
      messages.value.push({ id: genId('a'), role: 'assistant', content: '', status: 'streaming' })
      streaming.value = true
      statusText.value = ''

      const ac = new AbortController()
      controller = ac
      const body = { text: t }
      // 图片附件：设备端会把它转成本机 /api/agent/chat 的 images[]（多模态），非图片转 attachments[]
      if (atts.length) body.attachments = atts.map(a => ({ name: a.name, type: a.type, dataUrl: a.dataUrl }))
      if (currentSessionId.value) body.sessionId = currentSessionId.value
      else {
        if (props.projectPath) body.projectPath = props.projectPath
        // 引擎只在新建会话时生效（已有会话的引擎由服务端锁定）
        if (engine.value) body.engine = engine.value
      }
      if (model.value) body.model = model.value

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
          if (m) { m.stopped = true }
          myApi(`/user/devices/${props.device.id}/abort`, {
            method: 'POST',
            body: currentSessionId.value ? { sessionId: currentSessionId.value } : {},
          }).catch(() => {})
        } else {
          // 老版本设备端不认识 attachments：只发图的消息会被它按「消息内容不能为空」拦下，
          // 这句报错对用户毫无意义，换成能看懂的提示
          const oldDevice = atts.length > 0 && /消息内容不能为空/.test(String(e.message || ''))
          const msg = oldDevice ? '设备端的 g ai 版本过旧，还不支持图片，请升级后再发（也可以先补一句文字）' : e.message
          if (m && !m.content) {
            m.status = 'error'
            m.error = msg
            m.content = e.status === 503 ? '设备不在线，请确认电脑上的 g ai 已连接。' : `生成失败：${msg}`
          } else {
            toast(msg, 'bad')
          }
        }
      } finally {
        if (controller === ac) controller = null
        streaming.value = false
        statusText.value = ''
        const m = messages.value[idx]
        if (m) {
          if (m.stopped && !m.content) m.content = '（已停止生成）'
          if (m.status === 'streaming') m.status = 'done'
        }
      }
    }

    async function onSend(payload) {
      const text = typeof payload === 'string' ? payload : String(payload?.text || '')
      const files = typeof payload === 'string' ? [] : payload?.files
      const attachments = await toImageAttachments(files)
      if (files && files.length && !attachments.length) toast('图片读不出来，换一张试试', 'bad')
      await send(text, attachments)
    }

    function stop() {
      if (!streaming.value) return
      try { controller?.abort() } catch { /* ignore */ }
    }

    onMounted(() => {
      if (props.sessionId) loadHistory()
      else {
        currentSessionId.value = ''
        chatTitle.value = '新会话'
      }
      loadOptions()
      document.addEventListener('mousedown', onDocMouseDown, true)
      window.addEventListener('resize', onWinResize)
    })
    onBeforeUnmount(() => {
      document.removeEventListener('mousedown', onDocMouseDown, true)
      window.removeEventListener('resize', onWinResize)
      try { controller?.abort() } catch { /* ignore */ }
    })

    // 只放图片：设备端会把图片当多模态发回模型（非图片附件暂不走这条链路）
    const uploadConfig = { enabled: true, accept: 'image/*', maxCount: MAX_UPLOAD_COUNT, maxSize: 8 * 1024 * 1024, multiple: true }

    return {
      uploadConfig,
      messages, currentSessionId, chatTitle, loading, streaming, statusText, errorMsg,
      userAccount, userInitial, assistantAvatar, userAvatar,
      options, optionsReady, engine, model, engineLocked, engineName, modelLabel, modelTitle,
      menu, menuPos, engineWrap, modelWrap,
      onSend, stop, toggleMenu, pickEngine, pickModel, loadHistory,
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

      <div v-if="optionsReady" class="my-chat-tools">
        <div ref="engineWrap" class="my-sel">
          <button type="button" class="my-sel-btn" :class="{ open: menu === 'engine', locked: engineLocked }"
                  :disabled="engineLocked"
                  :title="engineLocked ? '本会话的引擎已锁定，要换引擎请新建会话' : '选择 Agent 引擎'"
                  @click="toggleMenu('engine')">
            <Icon name="bolt" :size="13"/>
            <span class="truncate">{{ engineName }}</span>
            <Icon name="down" :size="12" class="my-sel-caret"/>
          </button>
          <div v-if="menu === 'engine'" class="my-sel-menu"
               :style="{ top: menuPos.top + 'px', left: menuPos.left + 'px', width: menuPos.width + 'px' }">
            <button v-for="e in options.engines" :key="e.id" type="button" :class="{ on: e.id === engine }" @click="pickEngine(e.id)">
              <span class="my-sel-name truncate">{{ e.name }}</span>
              <Icon v-if="e.id === engine" name="check" :size="13"/>
            </button>
            <p v-if="engineLocked" class="dim small my-sel-tip">本会话的引擎已锁定，要换请新建会话</p>
          </div>
        </div>

        <div ref="modelWrap" class="my-sel">
          <button type="button" class="my-sel-btn" :class="{ open: menu === 'model' }"
                  :disabled="!options.models.length" :title="modelTitle" @click="toggleMenu('model')">
            <Icon name="cpu" :size="13"/>
            <span class="truncate">{{ modelLabel || '默认模型' }}</span>
            <Icon name="down" :size="12" class="my-sel-caret"/>
          </button>
          <div v-if="menu === 'model'" class="my-sel-menu"
               :style="{ top: menuPos.top + 'px', left: menuPos.left + 'px', width: menuPos.width + 'px' }">
            <button v-for="m in options.models" :key="m.model" type="button" :class="{ on: m.model === model }" :title="m.model" @click="pickModel(m.model)">
              <span class="my-sel-name truncate">{{ m.name }}<span v-if="m.isDefault" class="dim"> · 默认</span></span>
              <Icon v-if="m.model === model" name="check" :size="13"/>
            </button>
          </div>
        </div>

        <span v-if="statusText" class="dim small truncate my-chat-status">{{ statusText }}</span>
      </div>

      <div class="my-chat-body">
        <div v-if="loading" class="my-chat-loading dim small">正在加载会话…</div>
        <template v-else>
          <div v-if="errorMsg" class="my-banner bad chat-banner">
            <Icon name="warn" :size="15"/><span>{{ errorMsg }}</span>
            <button class="hbtn ghost xs" @click="loadHistory">重试</button>
          </div>
          <ChatContainer
            :messages="messages"
            :generating="streaming"
            theme="dark"
            :show-avatar="true"
            :assistant-avatar="assistantAvatar"
            :user-avatar="userAvatar"
            :model="modelLabel"
            :assistant-name="modelLabel || 'AI 助手'"
            :upload-config="uploadConfig"
            :welcome-title="sessionId ? '这个会话还没有消息' : '开始新会话'"
            :welcome-description="sessionId ? '输入消息发送，也可以带上图片；设备端会继续对话' : '输入消息发送，也可以带上图片；上方可选择 Agent 引擎与模型'"
            placeholder="发消息…"
            @send="onSend"
            @stop="stop"
          />
        </template>
      </div>
    </div>
  `,
})
