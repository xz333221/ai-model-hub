// 我的 AI · 设备列表页：在线状态、添加设备（一次性绑定码）、改名、解绑。
import { defineComponent, ref, computed, onMounted, onBeforeUnmount, nextTick } from '/vendor/vue.esm-browser.prod.js'
import { myAuth, myApi } from './api.js'
import { fmt, toast } from '../core.js'
import { Icon, Modal, Confirm, Empty } from '../ui.js'

export const DevicesView = defineComponent({
  name: 'DevicesView',
  components: { Icon, Modal, Confirm, Empty },
  emits: ['open', 'logout'],
  setup(_props, { emit }) {
    const devices = ref([])
    const loading = ref(true)
    const addOpen = ref(false)
    const bind = ref(null)
    const bindLoading = ref(false)
    const nowMs = ref(Date.now())
    const renameTarget = ref(null)
    const renameValue = ref('')
    const confirmDelete = ref(null)
    const baselineCount = ref(0)
    let pollTimer = null
    let tickTimer = null

    const siteUrl = computed(() => location.origin)
    const remainingSec = computed(() => (bind.value ? Math.max(0, Math.floor((Date.parse(bind.value.expiresAt) - nowMs.value) / 1000)) : 0))
    const countdown = computed(() => {
      const s = remainingSec.value
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
    })
    const formattedCode = computed(() => {
      const c = bind.value?.code || ''
      return c.length === 8 ? `${c.slice(0, 4)} ${c.slice(4)}` : c
    })

    async function load({ silent = false } = {}) {
      if (!silent) loading.value = true
      try {
        const data = await myApi('/user/devices')
        devices.value = data.devices || []
        if (addOpen.value && devices.value.length > baselineCount.value) {
          const before = baselineCount.value
          addOpen.value = false
          const added = devices.value.slice(before).map(d => d.name).join('、') || '新设备'
          toast(`设备已绑定：${added}`, 'ok')
        }
      } catch (e) {
        if (e.status !== 401 && !silent) toast(e.message, 'bad')
      } finally {
        loading.value = false
      }
    }

    async function generateBindCode() {
      bindLoading.value = true
      try {
        const data = await myApi('/user/devices/bind-code', { method: 'POST' })
        bind.value = { code: data.code, expiresAt: data.expiresAt }
        nowMs.value = Date.now()
      } catch (e) {
        toast(e.message, 'bad')
        addOpen.value = false
      } finally { bindLoading.value = false }
    }

    async function openAdd() {
      addOpen.value = true
      bind.value = null
      baselineCount.value = devices.value.length
      await generateBindCode()
    }

    function closeAdd() {
      addOpen.value = false
      bind.value = null
    }

    function startRename(d) {
      renameTarget.value = d
      renameValue.value = d.name
      nextTick(() => {
        const el = document.querySelector('.rename-input')
        if (el) { el.focus(); el.select() }
      })
    }

    async function saveRename() {
      const d = renameTarget.value
      if (!d) return
      const name = renameValue.value.trim()
      if (!name) return toast('设备名称不能为空', 'bad')
      try {
        await myApi(`/user/devices/${d.id}`, { method: 'PATCH', body: { name } })
        renameTarget.value = null
        toast('已改名', 'ok')
        await load({ silent: true })
      } catch (e) { toast(e.message, 'bad') }
    }

    async function removeDevice() {
      const d = confirmDelete.value
      confirmDelete.value = null
      if (!d) return
      try {
        await myApi(`/user/devices/${d.id}`, { method: 'DELETE' })
        toast(`已解绑「${d.name}」`, 'ok')
        await load({ silent: true })
      } catch (e) { toast(e.message, 'bad') }
    }

    async function copy(text, label = '已复制') {
      try {
        await navigator.clipboard.writeText(text)
        toast(label, 'ok')
      } catch { toast('复制失败，请手动长按选择复制', 'bad') }
    }

    async function logout() {
      try { await myApi('/auth/logout', { method: 'POST' }) } catch { /* ignore */ }
      myAuth.user = null
      emit('logout')
    }

    onMounted(() => {
      load()
      pollTimer = setInterval(() => {
        if (!document.hidden) load({ silent: true })
      }, 4000)
      tickTimer = setInterval(() => { nowMs.value = Date.now() }, 500)
    })
    onBeforeUnmount(() => {
      clearInterval(pollTimer)
      clearInterval(tickTimer)
    })

    return {
      devices, loading, addOpen, bind, bindLoading, renameTarget, renameValue, confirmDelete,
      siteUrl, remainingSec, countdown, formattedCode, myAuth, fmt,
      load, openAdd, closeAdd, generateBindCode, startRename, saveRename, removeDevice, copy, logout,
    }
  },
  template: `
    <div class="my-page">
      <header class="my-head">
        <div class="my-brand">
          <span class="brand-mark"><img src="/assets/logo.svg" alt="" width="34" height="34"/></span>
          <div>
            <strong>我的 AI</strong>
            <span class="dim small">{{ myAuth.user?.account }}</span>
          </div>
        </div>
        <button class="hbtn ghost sm" @click="logout"><Icon name="logout" :size="14"/>退出</button>
      </header>

      <div class="my-body">
        <div class="my-intro">
          <h2>我的设备</h2>
          <p class="dim small">在电脑的 <b>g ai</b> 里填入网站地址和一次性绑定码，就能在手机上查看会话、继续聊天。</p>
        </div>

        <button class="hbtn primary wide add-device-btn" @click="openAdd">
          <Icon name="plus" :size="16"/>添加设备
        </button>

        <div v-if="loading && !devices.length" class="empty"><p class="dim">正在加载设备…</p></div>
        <Empty v-else-if="!devices.length" icon="device" title="还没有绑定设备" hint="点上面的「添加设备」获取一次性绑定码"/>
        <div v-else class="my-list">
          <article v-for="d in devices" :key="d.id" class="my-card device-card">
            <div class="device-top">
              <span class="glyph"><Icon :name="'device'" :size="18"/></span>
              <div class="device-title">
                <h4>{{ d.name }}</h4>
                <p class="dim small">{{ d.platform || '未知平台' }}<template v-if="d.hostname"> · {{ d.hostname }}</template></p>
              </div>
              <span class="pill" :class="d.online ? 'ok' : 'idle'"><i class="dot"></i>{{ d.online ? '在线' : '离线' }}</span>
            </div>
            <p class="dim small device-seen">
              <Icon name="clock" :size="13"/>
              最后活跃：{{ d.lastSeenAt ? fmt.ago(d.lastSeenAt) : '尚未连接' }}
            </p>
            <div class="device-actions">
              <button class="hbtn primary sm" :disabled="!d.online" @click="$emit('open', d)">
                <Icon name="chat" :size="14"/>{{ d.online ? '查看会话' : '设备离线' }}
              </button>
              <button class="hbtn ghost sm" @click="startRename(d)"><Icon name="edit" :size="14"/>改名</button>
              <button class="hbtn danger sm" @click="confirmDelete = d"><Icon name="trash" :size="14"/>解绑</button>
            </div>
          </article>
        </div>

        <p class="my-foot-link dim small">管理控制台：<a href="/">模型配置中心</a></p>
      </div>

      <Modal v-if="addOpen" title="添加设备" @close="closeAdd">
        <div class="bind-wrap">
          <div v-if="bindLoading" class="dim">正在生成绑定码…</div>
          <template v-else-if="bind">
            <div class="bind-code-box">
              <span class="dim small">一次性绑定码（10 分钟内有效）</span>
              <div class="bind-code-row">
                <strong class="bind-code">{{ formattedCode }}</strong>
                <button class="icon-btn" title="复制绑定码" @click="copy(bind.code, '绑定码已复制')"><Icon name="copy" :size="16"/></button>
              </div>
              <span class="bind-timer" :class="{ expired: remainingSec <= 0 }">
                <Icon name="clock" :size="13"/>
                {{ remainingSec > 0 ? '剩余 ' + countdown + ' 过期' : '已过期，请重新生成' }}
              </span>
            </div>
            <div class="bind-steps">
              <ol>
                <li>在电脑打开 <b>g ai</b>（zen-gitsync）界面，进入设置里的「我的 AI / 设备连接」。</li>
                <li>
                  网站地址填入：
                  <span class="bind-url"><code>{{ siteUrl }}</code>
                    <button class="icon-btn xs" title="复制网站地址" @click="copy(siteUrl, '网站地址已复制')"><Icon name="copy" :size="13"/></button>
                  </span>
                </li>
                <li>绑定码填入上面这 8 位字符（不区分大小写）。</li>
                <li>点击连接后，等几秒这里会自动出现你的电脑。</li>
              </ol>
            </div>
          </template>
        </div>
        <template #footer>
          <button class="hbtn ghost" :disabled="bindLoading" @click="generateBindCode">重新生成</button>
          <button class="hbtn primary" @click="closeAdd">完成</button>
        </template>
      </Modal>

      <Modal v-if="renameTarget" title="设备改名" @close="renameTarget = null">
        <label class="hfield block">
          <span>设备名称</span>
          <input class="rename-input" v-model="renameValue" maxlength="64" @keydown.enter="saveRename"/>
        </label>
        <template #footer>
          <button class="hbtn ghost" @click="renameTarget = null">取消</button>
          <button class="hbtn primary" @click="saveRename">保存</button>
        </template>
      </Modal>

      <Confirm v-if="confirmDelete" title="解绑设备" danger confirm-text="解绑"
               :message="'确定解绑「' + confirmDelete.name + '」？解绑后该设备的连接会立即断开，需要重新绑定。'"
               @close="confirmDelete = null" @confirm="removeDevice"/>
    </div>
  `,
})
