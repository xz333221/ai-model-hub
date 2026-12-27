// 我的 AI · 会话列表（桌面会话栏 / 移动端会话页）：新建会话、搜索、项目筛选、删除会话。
// 列表样式对齐 g UI（zen-gitsync）的会话侧栏：紧凑行 + 时间/条数 + 选中态主色竖条。
import { defineComponent, ref, computed, onMounted, onBeforeUnmount, watch } from '/vendor/vue.esm-browser.prod.js'
// 项目筛选做成单行下拉（见模板 .my-project-select）：项目多时不再铺一屏 chips
import { myApi } from './api.js'
import { fmt, toast } from '../core.js'
import { Icon, Modal, Confirm, Empty } from '../ui.js'

function baseName(path) {
  return String(path || '').split(/[\\/]/).filter(Boolean).pop() || String(path || '未分组')
}

export const SessionsView = defineComponent({
  name: 'SessionsView',
  components: { Icon, Modal, Confirm, Empty },
  props: {
    device: { type: Object, required: true },
    activeId: { type: String, default: '' },
  },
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

    // ── 项目筛选下拉 ──
    const projectOpen = ref(false)
    const projQuery = ref('')
    const projWrap = ref(null)
    const projMenu = ref(null)
    const projPos = ref({ top: 0, left: 0, width: 0 })

    const filteredProjects = computed(() => {
      const kw = projQuery.value.trim().toLowerCase()
      if (!kw) return projectList.value
      return projectList.value.filter(p => `${p.name} ${p.path}`.toLowerCase().includes(kw))
    })
    const pickerLabel = computed(() => (activeProject.value ? projectName(activeProject.value) : '全部项目'))

    function toggleProjectMenu() {
      if (projectOpen.value) { projectOpen.value = false; return }
      projQuery.value = ''
      const r = projWrap.value?.getBoundingClientRect()
      if (r) projPos.value = { top: Math.round(r.bottom + 6), left: Math.round(r.left), width: Math.round(r.width) }
      projectOpen.value = true
    }

    function selectProject(path) {
      projectOpen.value = false
      if (activeProject.value === path) return
      activeProject.value = path
      loadSessions()
    }

    function onDocMouseDown(e) {
      if (!projectOpen.value) return
      if (projWrap.value?.contains(e.target) || projMenu.value?.contains(e.target)) return
      projectOpen.value = false
    }
    function onWinResize() { projectOpen.value = false }

    watch(q, () => {
      clearTimeout(searchTimer)
      searchTimer = setTimeout(() => loadSessions(), 260)
    })
    watch(() => props.device.id, () => {
      activeProject.value = ''
      q.value = ''
      projectOpen.value = false
      loadAll()
    })
    onBeforeUnmount(() => {
      clearTimeout(searchTimer)
      document.removeEventListener('mousedown', onDocMouseDown, true)
      window.removeEventListener('resize', onWinResize)
    })
    onMounted(() => {
      loadAll()
      document.addEventListener('mousedown', onDocMouseDown, true)
      window.addEventListener('resize', onWinResize)
    })

    const projectList = computed(() => {
      const map = new Map()
      for (const p of projects.value) map.set(p.path, p.name || baseName(p.path))
      for (const s of sessions.value) {
        if (s.projectPath && !map.has(s.projectPath)) map.set(s.projectPath, s.projectName || baseName(s.projectPath))
      }
      return Array.from(map, ([path, name]) => ({ path, name }))
    })

    function projectName(path) {
      const hit = projectList.value.find(p => p.path === path)
      return hit ? hit.name : baseName(path)
    }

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
      projectList, fmt, baseName, projectName, refresh: loadSessions,
      projectOpen, projQuery, projWrap, projMenu, projPos, filteredProjects, pickerLabel,
      toggleProjectMenu, selectProject,
      loadAll, loadSessions, openSession, startNew, removeSession,
    }
  },
  template: `
    <div class="my-col">
      <header class="my-col-head">
        <button class="icon-btn only-narrow" title="返回设备列表" @click="$emit('back')"><Icon name="back" :size="18"/></button>
        <div class="my-title">
          <strong class="truncate">{{ device.name }}</strong>
          <span class="dim small truncate">{{ device.online ? '在线' : '离线' }} · 会话列表</span>
        </div>
        <button class="icon-btn" title="刷新" :disabled="loading" @click="loadAll"><Icon name="refresh" :size="16"/></button>
      </header>

      <div class="my-col-body my-sessions-body">
        <div v-if="offline" class="my-banner bad">
          <Icon name="warn" :size="15"/><span>{{ errorMsg }}</span>
          <button class="hbtn ghost xs" @click="loadAll">重试</button>
        </div>
        <div v-else-if="errorMsg" class="my-banner bad"><Icon name="warn" :size="15"/><span>{{ errorMsg }}</span></div>

        <button class="my-new-btn" @click="newOpen = true"><Icon name="plus" :size="15"/>新建会话</button>

        <label class="my-search">
          <Icon name="search" :size="15"/>
          <input v-model="q" type="search" placeholder="搜索会话标题或内容" enterkeyhint="search"/>
        </label>

        <div v-if="projectList.length" ref="projWrap" class="my-project-select">
          <button type="button" class="my-project-btn" :class="{ on: !!activeProject, open: projectOpen }"
                  :title="activeProject || '全部项目'" @click="toggleProjectMenu">
            <Icon name="device" :size="14"/>
            <span class="my-project-label truncate">{{ pickerLabel }}</span>
            <span class="my-project-n">{{ activeProject ? '已筛选' : projectList.length + ' 个项目' }}</span>
            <Icon name="down" :size="14" class="my-project-caret"/>
          </button>
          <div v-if="projectOpen" ref="projMenu" class="my-project-menu"
               :style="{ top: projPos.top + 'px', left: projPos.left + 'px', width: projPos.width + 'px' }">
            <label class="my-project-search">
              <Icon name="search" :size="13"/>
              <input v-model="projQuery" type="search" placeholder="筛选项目…" @keydown.esc="projectOpen = false"/>
            </label>
            <ul class="my-project-list">
              <li>
                <button type="button" :class="{ on: !activeProject }" @click="selectProject('')">
                  <span class="my-project-option-text"><strong>全部项目</strong></span>
                  <Icon v-if="!activeProject" name="check" :size="14"/>
                </button>
              </li>
              <li v-for="p in filteredProjects" :key="p.path">
                <button type="button" :class="{ on: activeProject === p.path }" :title="p.path" @click="selectProject(p.path)">
                  <span class="my-project-option-text">
                    <strong class="truncate">{{ p.name }}</strong>
                    <span class="dim small mono truncate">{{ p.path }}</span>
                  </span>
                  <Icon v-if="activeProject === p.path" name="check" :size="14"/>
                </button>
              </li>
            </ul>
            <p v-if="!filteredProjects.length" class="dim small my-project-empty">没有匹配的项目</p>
          </div>
        </div>

        <div v-if="loading && !sessions.length" class="my-hint dim small">正在读取会话…</div>
        <Empty v-else-if="!sessions.length && !offline" icon="chat"
               :title="q ? '没有匹配的会话' : '还没有会话'"
               :hint="q ? '换个关键词试试' : '点「新建会话」选择项目开始聊天'"/>

        <ul v-else class="my-conv-list">
          <li v-for="s in sessions" :key="s.id" class="my-conv-item" :class="{ on: activeId === s.id }">
            <button class="my-conv-main" :title="s.title || '未命名会话'" @click="openSession(s)">
              <span class="my-conv-title">{{ s.title || '未命名会话' }}</span>
              <span class="my-conv-meta">
                <span class="truncate">{{ projectName(s.projectPath) }}</span>
                <span>·</span>
                <span class="nowrap">{{ fmt.ago(s.updatedAt || s.createdAt) }}</span>
                <span v-if="s.messageCount != null" class="nowrap">· {{ s.messageCount }} 条</span>
              </span>
            </button>
            <button class="my-conv-del" title="删除会话" @click.stop="confirmDelete = s"><Icon name="trash" :size="14"/></button>
          </li>
        </ul>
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
