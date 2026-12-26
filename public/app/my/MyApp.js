// 「我的 AI」入口：登录/注册 + 设备 → 会话 → 聊天 单栏移动优先布局。
import { defineComponent, ref, onMounted } from '/vendor/vue.esm-browser.prod.js'
import { myAuth, myApi, loadMe } from './api.js'
import { DevicesView } from './Devices.js'
import { SessionsView } from './Sessions.js'
import { ChatView } from './Chat.js'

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
    const screen = ref('devices')
    const currentDevice = ref(null)
    const chatTarget = ref(null)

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
      screen.value = 'sessions'
    }

    function openChat(target) {
      chatTarget.value = target
      screen.value = 'chat'
    }

    function onLogout() {
      screen.value = 'devices'
      currentDevice.value = null
      chatTarget.value = null
    }

    onMounted(() => {
      if (!myAuth.ready) loadMe()
    })

    return {
      myAuth, mode, account, password, inviteCode, err, busy, screen, currentDevice, chatTarget,
      submit, switchMode, openDevice, openChat, onLogout,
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

    <div v-else class="my-shell">
      <DevicesView v-if="screen === 'devices'" @open="openDevice" @logout="onLogout"/>
      <SessionsView v-else-if="screen === 'sessions' && currentDevice" :device="currentDevice"
                    @back="screen = 'devices'" @open-chat="openChat"/>
      <ChatView v-else-if="screen === 'chat' && currentDevice && chatTarget" :device="currentDevice"
                :session-id="chatTarget.sessionId || ''" :project-path="chatTarget.projectPath || ''"
                :title="chatTarget.title || '会话'" @back="screen = 'sessions'"/>
    </div>
  `,
})
