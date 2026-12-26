// 我的 AI · 设备内会话列表：按项目分组、搜索、新建会话、删除会话。
import { defineComponent, ref, computed, onMounted, onBeforeUnmount, watch } from '/vendor/vue.esm-browser.prod.js'
import { myApi } from './api.js'
import { fmt, toast } from '../core.js'
import { Icon, Modal, Confirm, Empty } from '../ui.js'

function baseName(path) {
  return String(path || '').split(/[\\/]/).filter(Boolean).pop() || String(path || '未分组')
}

export const SessionsView = defineComponent({
  name: 'SessionsView',
  components: { Icon, Modal, Confirm, Empty },
  props: { device: { type: Object, required: true } },
  emits: ['back', 'open-chat'],
  setup(props, { emit }) {
    const projects = ref([])
    const sessions = ref([])
    const loading = ref(true)
    const offline = ref(false)
    const errorMsg = ref('')
    const q = ref('')
    const activeProject = ref('')
    const newOpen = ref(false)
    const confirmDelete = ref(null)
    let searchTimer = null

    function queryString() {
      const p = new URLSearchParams()
      if (activeProject.value) p.set('project', activeProject.value)
      if (q.value.trim()) p.set('q', q.value.trim())
      const s = p.toString()
      return s ? `?${s}` : ''
    }

    async function loadSessions({ silent = false } = {}) {
      if (!silent) loading.value = true
      try {
        const data = await myApi(`/user/devices/${props.device.id}/sessions${queryString()}`)
        sessions.value = data.sessions || []
        offline.value = false
        errorMsg.value = ''
      } catch (e) {
        if (e.status === 503) {
          offline.value = true
          errorMsg.value = '设备不在线，请确认电脑上的 g ai 已启动并已连接。'
        } else if (e.status !== 401) {
          errorMsg.value = e.message
        }
        if (!silent) sessions.value = []
      } finally {
        loading.value = false
      }
    }

    async function loadAll() {
      loading.value = true
      offline.value = false
      errorMsg.value = ''
      try {
        const [p, s] = await Promise.all([
          myApi(`/user/devices/${props.device.id}/projects`),
          myApi(`/user/devices/${props.device.id}/sessions${queryString()}`),
        ])
        projects.value = p.projects || []
        sessions.value = s.sessions || []
      } catch (e) {
        if (e.status === 503) {
          offline.value = true
          errorMsg.value = '设备不在线，请确认电脑上的 g ai 已启动并已连接。'
        } else if (e.status !== 401) {
          errorMsg.value = e.message
        }
        sessions.value = []
      } finally {
        loading.value = false
      }
    }

    function pickProject(path) {
      activeProject.value = activeProject.value === path ? '' : path
      loadSessions()
    }

    watch(q, () => {
      clearTimeout(searchTimer)
      searchTimer = setTimeout(() => loadSessions(), 260)
    })
    onBeforeUnmount(() => clearTimeout(searchTimer))
    onMounted(loadAll)

    const projectList = computed(() => {
      const map = new Map()
      for (const p of projects.value) map.set(p.path, p.name || baseName(p.path))
      for (const s of sessions.value) {
        if (s.projectPath && !map.has(s.projectPath)) map.set(s.projectPath, s.projectName || baseName(s.projectPath))
      }
      return Array.from(map, ([path, name]) => ({ path, name }))
    })

    const groups = computed(() => {
      const map = new Map()
      for (const s of sessions.value) {
        const path = s.projectPath || ''
        if (!map.has(path)) map.set(path, { path, name: s.projectName || baseName(path), sessions: [] })
        map.get(path).sessions.push(s)
      }
      const order = projectList.value.map(p => p.path)
      return Array.from(map.values()).sort((a, b) => {
        const ia = order.indexOf(a.path)
        const ib = order.indexOf(b.path)
        return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib)
      })
    })

    function openSession(s) {
      emit('open-chat', {
        sessionId: s.id,
        projectPath: s.projectPath || '',
        title: s.title || '会话',
      })
    }

    function startNew(project) {
      newOpen.value = false
      emit('open-chat', {
        sessionId: null,
        projectPath: project.path,
        title: '新会话',
      })
    }

    async function removeSession() {
      const s = confirmDelete.value
      confirmDelete.value = null
      if (!s) return
      try {
        await myApi(`/user/devices/${props.device.id}/sessions/${encodeURIComponent(s.id)}`, { method: 'DELETE' })
        toast('会话已删除', 'ok')
        await loadSessions()
      } catch (e) { toast(e.message, 'bad') }
    }

    return {
      projects, sessions, loading, offline, errorMsg, q, activeProject, newOpen, confirmDelete,
      projectList, groups, fmt, baseName,
      loadAll, loadSessions, pickProject, openSession, startNew, removeSession,
    }
  },
  template: `
    <div class="my-page">
      <header class="my-head">
        <button class="icon-btn" title="返回设备列表" @click="$emit('back')"><Icon name="back" :size="18"/></button>
        <div class="my-title">
          <strong>{{ device.name }}</strong>
          <span class="dim small">会话列表</span>
        </div>
        <button class="icon-btn" title="刷新" :disabled="loading" @click="loadAll"><Icon name="refresh" :size="16"/></button>
      </header>

      <div class="my-body">
        <div v-if="offline" class="my-banner bad">
          <Icon name="warn" :size="15"/><span>{{ errorMsg }}</span>
          <button class="hbtn ghost xs" @click="loadAll">重试</button>
        </div>
        <div v-else-if="errorMsg" class="my-banner bad"><Icon name="warn" :size="15"/><span>{{ errorMsg }}</span></div>

        <div class="sessions-toolbar">
          <label class="my-search">
            <Icon name="search" :size="15"/>
            <input v-model="q" type="search" placeholder="搜索会话标题或内容" enterkeyhint="search"/>
          </label>
          <button class="hbtn primary sm" @click="newOpen = true"><Icon name="plus" :size="15"/>新建会话</button>
        </div>

        <div v-if="projectList.length" class="chips selectable project-chips">
          <button class="chip" :class="{ on: !activeProject }" @click="pickProject('')">全部项目</button>
          <button v-for="p in projectList" :key="p.path" class="chip" :class="{ on: activeProject === p.path }"
                  :title="p.path" @click="pickProject(p.path)">{{ p.name }}</button>
        </div>

        <div v-if="loading && !sessions.length" class="empty"><p class="dim">正在读取会话…</p></div>
        <Empty v-else-if="!sessions.length && !offline" icon="chat"
               :title="q ? '没有匹配的会话' : '还没有会话'"
               :hint="q ? '换个关键词试试' : '点「新建会话」选择项目开始聊天'"/>

        <div v-else class="session-groups">
          <section v-for="g in groups" :key="g.path" class="session-group">
            <header class="group-head">
              <span class="glyph sm"><Icon name="device" :size="14"/></span>
              <div class="group-title">
                <h4>{{ g.name }}</h4>
                <span class="dim small mono">{{ g.path }}</span>
              </div>
              <span class="dim small">{{ g.sessions.length }} 个会话</span>
            </header>
            <div class="session-list">
              <article v-for="s in g.sessions" :key="s.id" class="my-card session-card" @click="openSession(s)">
                <div class="session-main">
                  <h4>{{ s.title || '未命名会话' }}</h4>
                  <p v-if="s.preview" class="dim small preview">{{ s.preview }}</p>
                  <div class="session-meta dim small">
                    <span><Icon name="clock" :size="12"/>{{ fmt.ago(s.updatedAt || s.createdAt) }}</span>
                    <span v-if="s.messageCount != null">{{ s.messageCount }} 条消息</span>
                  </div>
                </div>
                <button class="icon-btn" title="删除会话" @click.stop="confirmDelete = s"><Icon name="trash" :size="15"/></button>
              </article>
            </div>
          </section>
        </div>
      </div>

      <Modal v-if="newOpen" title="新建会话" @close="newOpen = false">
        <p class="dim small">选择要在哪个项目里开始新的会话：</p>
        <div v-if="projectList.length" class="project-picker">
          <button v-for="p in projectList" :key="p.path" class="project-option" @click="startNew(p)">
            <span class="glyph sm"><Icon name="device" :size="14"/></span>
            <span class="project-option-text">
              <strong>{{ p.name }}</strong>
              <span class="dim small mono">{{ p.path }}</span>
            </span>
            <Icon name="down" :size="15"/>
          </button>
        </div>
        <Empty v-else icon="device" title="设备没有返回项目" hint="请先在电脑的 g ai 里打开或创建一个项目"/>
      </Modal>

      <Confirm v-if="confirmDelete" title="删除会话" danger confirm-text="删除"
               :message="'确定删除会话「' + (confirmDelete.title || confirmDelete.id) + '」？删除后不可恢复。'"
               @close="confirmDelete = null" @confirm="removeSession"/>
    </div>
  `,
})
