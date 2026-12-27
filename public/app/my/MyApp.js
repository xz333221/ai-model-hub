// 「我的 AI」入口：登录/注册 + 桌面三栏（设备 / 会话 / 聊天），移动端单栏分屏。
// 视觉与布局对齐 g UI（zen-gitsync）的会话列表 + 聊天主区。
import { defineComponent, ref, computed, watch, onMounted, onBeforeUnmount } from '/vendor/vue.esm-browser.prod.js'
import { myAuth, myApi, loadMe } from './api.js'
import { DevicesView } from './Devices.js'
import { SessionsView } from './Sessions.js'
import { ChatView } from './Chat.js'

// 与 my.css 里的三栏断点保持一致
const WIDE_QUERY = '(min-width: 1024px)'

export const MyApp = defineComponent({
  name: 'MyApp',
  components: { DevicesView, SessionsView, ChatView },
  setup() {
    const mode = ref('login')
    const account = ref('')
    const password = ref('')
    const inviteCode = ref('')
    const err = ref('')
    const busy = ref(false)

    const wide = ref(false)
    const screen = ref('devices')      // 窄屏当前屏：devices / sessions / chat
    const currentDevice = ref(null)
    const chatTarget = ref(null)       // { sessionId, projectPath, title, key }
    const sessionsRef = ref(null)
    let chatSeq = 0
    let mql = null

    const activeSessionId = computed(() => (chatTarget.value && chatTarget.value.sessionId) || '')

    function onMediaChange(e) { wide.value = e.matches }

    async function submit() {
      const acc = account.value.trim()
      if (!acc) { err.value = '请填写账号'; return }
      if (!password.value) { err.value = '请填写密码'; return }
      if (mode.value === 'register') {
        if (acc.length < 3 || acc.length > 32) { err.value = '账号长度需为 3-32 位'; return }
        if (password.value.length < 6) { err.value = '密码至少 6 位'; return }
        if (!inviteCode.value.trim()) { err.value = '请填写邀请码'; return }
      }
      busy.value = true
      err.value = ''
      try {
        const body = mode.value === 'login'
          ? { account: acc, password: password.value }
          : { account: acc, password: password.value, inviteCode: inviteCode.value.trim() }
        const data = await myApi(mode.value === 'login' ? '/auth/login' : '/auth/register', { method: 'POST', body })
        myAuth.user = data.user
        password.value = ''
        inviteCode.value = ''
        screen.value = 'devices'
      } catch (e) {
        err.value = e.message
      } finally {
        busy.value = false
      }
    }

    function switchMode(next) {
      mode.value = next
      err.value = ''
    }

    function openDevice(device) {
      currentDevice.value = device
      chatTarget.value = null
      if (!wide.value) screen.value = 'sessions'
    }

    function openChat(target) {
      chatTarget.value = { ...target, key: ++chatSeq }
      if (!wide.value) screen.value = 'chat'
    }

    function closeChat() {
      chatTarget.value = null
      if (!wide.value) screen.value = 'sessions'
    }

    function backToDevices() {
      if (wide.value) return
      screen.value = 'devices'
      currentDevice.value = null
      chatTarget.value = null
    }

    // 设备列表每次轮询后回传：同步当前设备的在线状态；宽屏首次加载时自动选一台设备
    function onDevices(list) {
      const cur = currentDevice.value
      if (cur) {
        const fresh = (list || []).find(d => d.id === cur.id)
        if (fresh) currentDevice.value = fresh
        else {
          currentDevice.value = null
          chatTarget.value = null
          if (!wide.value && screen.value !== 'devices') screen.value = 'devices'
        }
      }
      if (wide.value && !currentDevice.value && list && list.length) {
        currentDevice.value = list.find(d => d.online) || list[0]
      }
    }

    function onSessionCreated() {
      const s = sessionsRef.value
      if (s && typeof s.refresh === 'function') s.refresh()
    }

    function onLogout() {
      screen.value = 'devices'
      currentDevice.value = null
      chatTarget.value = null
    }

    // 窗口变窄时，按当前状态落到对应的一屏
    watch(wide, (w) => {
      if (!w) screen.value = chatTarget.value ? 'chat' : (currentDevice.value ? 'sessions' : 'devices')
    })

    onMounted(() => {
      if (!myAuth.ready) loadMe()
      mql = window.matchMedia(WIDE_QUERY)
      wide.value = mql.matches
      if (mql.addEventListener) mql.addEventListener('change', onMediaChange)
      else if (mql.addListener) mql.addListener(onMediaChange)
    })
    onBeforeUnmount(() => {
      if (!mql) return
      if (mql.removeEventListener) mql.removeEventListener('change', onMediaChange)
      else if (mql.removeListener) mql.removeListener(onMediaChange)
    })

    return {
      myAuth, mode, account, password, inviteCode, err, busy,
      wide, screen, currentDevice, chatTarget, sessionsRef, activeSessionId,
      submit, switchMode, openDevice, openChat, closeChat, backToDevices, onDevices, onSessionCreated, onLogout,
    }
  },
  template: `
    <div v-if="!myAuth.ready" class="boot">
      <div class="boot-mark"><img src="/assets/logo.svg" alt="" width="54" height="54"/></div>
      <p class="dim">正在加载「我的 AI」…</p>
    </div>

    <div v-else-if="!myAuth.user" class="my-auth">
      <form class="my-auth-card" @submit.prevent="submit">
        <div class="login-mark"><img src="/assets/logo.svg" alt="" width="52" height="52"/></div>
        <h1>我的 AI</h1>
        <p class="dim small">在手机上连接你的电脑，继续 g ai 里的会话</p>

        <div class="seg auth-tabs">
          <button type="button" :class="{ on: mode === 'login' }" @click="switchMode('login')">登录</button>
          <button type="button" :class="{ on: mode === 'register' }" @click="switchMode('register')">注册</button>
        </div>

        <label class="hfield block">
          <span>账号</span>
          <input v-model="account" autocomplete="username" autocapitalize="none" placeholder="3-32 位字母 / 数字"/>
        </label>
        <label class="hfield block">
          <span>密码</span>
          <input type="password" v-model="password" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" placeholder="至少 6 位"/>
        </label>
        <label v-if="mode === 'register'" class="hfield block">
          <span>邀请码</span>
          <input v-model="inviteCode" autocomplete="off" autocapitalize="characters" placeholder="8 位邀请码（向管理员索取）"/>
        </label>

        <button class="hbtn primary wide" :disabled="busy">
          {{ busy ? '请稍候…' : mode === 'login' ? '登录' : '注册并登录' }}
        </button>
        <p v-if="err" class="err-line center">{{ err }}</p>

        <p class="dim small auth-foot">
          没有邀请码？请联系管理员在控制台「安全 → 注册邀请码」生成。<br/>
          <a href="/">返回管理控制台</a>
        </p>
      </form>
    </div>

    <div v-else class="my-app" :class="{ 'is-wide': wide }">
      <aside class="my-pane my-pane-devices" v-show="wide || screen === 'devices'">
        <DevicesView :current-id="currentDevice ? currentDevice.id : ''"
                     @open="openDevice" @logout="onLogout" @loaded="onDevices"/>
      </aside>

      <aside class="my-pane my-pane-sessions"
             v-show="wide ? !!currentDevice : (screen === 'sessions' && !!currentDevice)">
        <SessionsView v-if="currentDevice" ref="sessionsRef" :device="currentDevice" :active-id="activeSessionId"
                      @back="backToDevices" @open-chat="openChat"/>
      </aside>

      <main class="my-pane my-pane-main" v-show="wide || screen === 'chat'">
        <ChatView v-if="currentDevice && chatTarget" :key="chatTarget.key" :device="currentDevice"
                  :session-id="chatTarget.sessionId || ''" :project-path="chatTarget.projectPath || ''"
                  :title="chatTarget.title || '会话'" @back="closeChat" @created="onSessionCreated"/>
        <div v-else class="my-welcome">
          <div class="welcome-mark"><img src="/assets/logo.svg" alt="" width="62" height="62"/></div>
          <h2>我的 AI</h2>
          <p class="dim">{{ currentDevice ? '从左侧选择会话继续聊天，或点「新建会话」开始新的对话。' : '先在左侧选择一台设备。' }}</p>
        </div>
      </main>
    </div>
  `,
})
