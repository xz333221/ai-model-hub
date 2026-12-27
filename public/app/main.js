// 应用外壳：登录、侧边导航、全局数据加载与视图切换。
import { createApp, defineComponent, ref, computed, onMounted, watch } from '/vendor/vue.esm-browser.prod.js'
import { state, api, auth, toast } from './core.js'
import { Icon } from './ui.js'
import { OverviewView } from './views/overview.js'
import { ModelsView } from './views/models.js'
import { PlansView } from './views/plans.js'
import { KeysView } from './views/keys.js'
import { LogsView } from './views/logs.js'
import { SecurityView } from './views/security.js'
import { DocsView } from './views/docs.js'
import { SettingsView } from './views/settings.js'

const NAV = [
  { key: 'overview', label: '总览', icon: 'grid' },
  { key: 'models', label: '模型', icon: 'cpu' },
  { key: 'plans', label: '套餐', icon: 'wallet' },
  { key: 'keys', label: '访问密钥', icon: 'key' },
  { key: 'logs', label: '调用日志', icon: 'pulse' },
  { key: 'security', label: '安全', icon: 'shield' },
  { key: 'docs', label: '接入指南', icon: 'book' },
  { key: 'settings', label: '系统', icon: 'gear' },
]

const App = defineComponent({
  name: 'App',
  components: { Icon, OverviewView, ModelsView, PlansView, KeysView, LogsView, SecurityView, DocsView, SettingsView },
  setup() {
    const password = ref('')
    const loginError = ref('')
    const loggingIn = ref(false)
    const testing = ref(false)

    const currentView = computed(() => ({
      overview: OverviewView, models: ModelsView, plans: PlansView, keys: KeysView,
      logs: LogsView, security: SecurityView, docs: DocsView, settings: SettingsView,
    }[state.view] || OverviewView))

    async function loadAll() {
      const [models, plans, keys, whitelist, overview, session] = await Promise.all([
        api('/models'), api('/plans'), api('/keys'), api('/ip-whitelist'), api('/overview'), api('/admin/session'),
      ])
      state.models = models.models
      state.plans = plans.plans
      state.keys = keys.keys
      state.whitelist = whitelist
      state.overview = overview
      state.session = session
      state.loggedIn = true
      state.ready = true
    }

    async function login() {
      loggingIn.value = true
      loginError.value = ''
      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: password.value }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.message || '登录失败')
        auth.token = data.token
        password.value = ''
        await loadAll()
      } catch (e) {
        loginError.value = e.message
      } finally { loggingIn.value = false }
    }

    async function logout() {
      try { await api('/admin/logout', { method: 'POST' }) } catch { /* ignore */ }
      auth.token = ''
      state.loggedIn = false
      state.view = 'overview'
    }

    async function testAll() {
      testing.value = true
      toast('正在逐个检测连通性…')
      try {
        const res = await api('/models/test-all', { method: 'POST' })
        const ok = res.results.filter(r => r.ok).length
        toast(`检测完成：${ok}/${res.results.length} 个模型连通`, ok === res.results.length ? 'ok' : 'bad')
        await loadAll()
      } catch (e) { toast(e.message, 'bad') } finally { testing.value = false }
    }

    function go(view) { state.view = view }

    async function openModel(m) {
      state.view = 'models'
      // 交给模型视图自己的详情抽屉：这里通过事件总线式 hack 传参
      window.dispatchEvent(new CustomEvent('hub:open-model', { detail: m.id }))
    }

    onMounted(async () => {
      if (auth.token) {
        try { await loadAll() } catch { state.loggedIn = false }
      }
      state.ready = true
    })

    watch(() => state.loggedIn, v => { if (!v) state.ready = true })

    return { NAV, state, password, loginError, loggingIn, testing, currentView, login, logout, testAll, go, openModel, loadAll }
  },
  template: `
    <div v-if="!state.ready" class="boot">
      <div class="boot-mark"><img src="/assets/logo.svg" alt="" width="54" height="54"/></div>
      <p class="dim">正在加载控制台…</p>
    </div>

    <div v-else-if="!state.loggedIn" class="login">
      <form class="login-card" @submit.prevent="login">
        <div class="login-mark"><img src="/assets/logo.svg" alt="" width="52" height="52"/></div>
        <h1>AI Model Hub</h1>
        <p class="dim">统一管理供应商、Token Plan 与中心访问密钥</p>
        <label class="hfield block">
          <span>管理密码</span>
          <input type="password" v-model="password" autocomplete="current-password" placeholder="输入管理密码" autofocus/>
        </label>
        <button class="hbtn primary wide" :disabled="loggingIn || !password">{{ loggingIn ? '登录中…' : '进入控制台' }}</button>
        <p v-if="loginError" class="err-line center">{{ loginError }}</p>
        <p class="dim small center"><a href="/my">手机访问 · 我的 AI →</a></p>
      </form>
    </div>

    <div v-else class="shell">
      <aside class="side">
        <div class="brand">
          <span class="brand-mark"><img src="/assets/logo.svg" alt="" width="38" height="38"/></span>
          <div>
            <strong>AI Model Hub</strong>
            <span class="dim small">MODEL CONTROL PLANE</span>
          </div>
        </div>

        <nav class="nav">
          <button v-for="n in NAV" :key="n.key" class="nav-item" :class="{ on: state.view === n.key }" @click="go(n.key)">
            <Icon :name="n.icon" :size="17"/>
            <span>{{ n.label }}</span>
            <em v-if="n.key === 'models'">{{ state.models.length }}</em>
            <em v-if="n.key === 'keys'">{{ state.keys.length }}</em>
          </button>
          <a class="nav-item" href="/my"><Icon name="device" :size="17"/><span>我的 AI</span></a>
        </nav>

        <div class="side-foot">
          <div class="mini-status">
            <span class="dot" :class="state.overview?.models?.failing ? 'bad' : 'ok'"></span>
            <span class="dim small">{{ state.overview?.models?.ok ?? 0 }}/{{ state.models.length }} 个模型连通</span>
          </div>
          <button class="hbtn ghost wide" @click="logout"><Icon name="logout" :size="15"/>退出登录</button>
        </div>
      </aside>

      <main class="main">
        <div class="topbar">
          <div class="crumb">
            <span class="dim">{{ NAV.find(n => n.key === state.view)?.label }}</span>
          </div>
          <div class="row gap">
            <button class="hbtn ghost sm" @click="loadAll" :disabled="state.loading > 0"><Icon name="refresh" :size="14"/>刷新</button>
            <span class="dim small">{{ state.session?.ip || '' }}</span>
          </div>
        </div>

        <component :is="currentView" @go="go" @test-all="testAll" @open-model="openModel" @changed="loadAll"/>
      </main>

      <div class="toasts">
        <div v-for="t in state.toasts" :key="t.id" class="toast" :class="t.kind">{{ t.message }}</div>
      </div>
      <div v-if="state.loading > 0" class="progress"></div>
    </div>
  `,
})

// /my 走独立打包产物（my-bundle.js：带上 zen-ai-chat-ui 等 npm 依赖与它自己的 Vue），
// 管理端照旧用 /vendor 里的 Vue，两边互不干扰。
function mountMyPage() {
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = '/app/my/my-bundle.css'
  document.head.appendChild(link)
  import('/app/my/my-bundle.js')
    .then((mod) => mod.mountMyApp(document.getElementById('app')))
    .catch((err) => {
      const el = document.getElementById('app')
      if (el) el.innerHTML = '<div class="boot"><p class="dim">页面加载失败：' + String((err && err.message) || err) + '</p></div>'
    })
}

if (location.pathname === '/my' || location.pathname.startsWith('/my/')) {
  mountMyPage()
} else {
  createApp(App).mount('#app')
}
