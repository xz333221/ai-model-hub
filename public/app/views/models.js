// 模型矩阵：搜索/筛选、卡片与表格两种视图、详情抽屉、添加/编辑弹窗（复用 ai-model-form 的 AddModelForm）。
import { defineComponent, computed, ref, reactive, h, onMounted, onBeforeUnmount } from '/vendor/vue.esm-browser.prod.js'
import { state, api, toast, fmt, providerGlyph, providerName, providerIconForEndpoint, providerIconNameForEndpoint } from '../core.js'
import { Icon, Modal, Drawer, Confirm, Empty, StatusPill, Sparkline } from '../ui.js'
import { AddModelForm, SavedModelList } from '/vendor/ai-model-form.mjs'

export const ModelsView = defineComponent({
  name: 'ModelsView',
  components: { Icon, Modal, Drawer, Confirm, Empty, StatusPill, Sparkline, SavedModelList },
  emits: ['changed'],
  setup(_props, { emit }) {
    const q = ref('')
    const providerFilter = ref('')
    const statusFilter = ref('')
    const planFilter = ref('')
    const layout = ref(localStorage.getItem('hub_models_layout_v2') || 'list')
    const detail = ref(null)
    const probes = ref([])
    const confirmDelete = ref(null)
    const showForm = ref(false)
    const editing = ref(null)
    const extra = ref({ planId: '', tags: '', notes: '', enabled: true })
    const busy = ref('')
    const iconFailed = reactive({})
    function providerIcon(endpoint) {
      if (iconFailed[endpoint]) return ''
      return providerIconForEndpoint(endpoint)
    }

    const providers = computed(() => {
      const set = new Map()
      for (const m of state.models) set.set(m.endpoint, providerName(m.endpoint))
      return Array.from(set, ([endpoint, name]) => ({ endpoint, name }))
    })

    // 是否探测过：新数据看 lastCheckedAt；老数据（迁移前）只有 lastLatencyMs
    function isProbed(m) {
      return m.lastLatencyMs != null || Boolean(m.lastCheckedAt)
    }
    function lastCheckedText(m) {
      if (m.lastCheckedAt) return fmt.ago(m.lastCheckedAt)
      return m.lastLatencyMs != null ? '已探测' : '未检测'
    }

    const filtered = computed(() => state.models.filter(m => {
      if (providerFilter.value && m.endpoint !== providerFilter.value) return false
      if (planFilter.value && m.planId !== planFilter.value) return false
      if (statusFilter.value === 'ok' && !m.lastOk) return false
      if (statusFilter.value === 'bad' && (m.lastOk || !isProbed(m))) return false
      if (statusFilter.value === 'idle' && isProbed(m)) return false
      if (statusFilter.value === 'off' && m.enabled) return false
      if (!q.value.trim()) return true
      const needle = q.value.trim().toLowerCase()
      return [m.name, m.model, m.endpoint, m.planName, ...(m.tags || [])]
        .some(v => String(v || '').toLowerCase().includes(needle))
    }))

    function planName(id) {
      return state.plans.find(p => p.id === id)?.name || ''
    }

    async function openDetail(m) {
      detail.value = m
      probes.value = []
      try {
        const data = await api(`/models/${m.id}`)
        detail.value = data.model
        probes.value = data.probes || []
      } catch (e) { toast(e.message, 'bad') }
    }

    async function test(m) {
      busy.value = m.id
      try {
        const r = await api(`/models/${m.id}/test`, { method: 'POST' })
        toast(`${m.name}：${r.ok ? '已连通' : '未连通'} · ${fmt.latency(r.latencyMs)}`, r.ok ? 'ok' : 'bad')
        await reload()
        if (detail.value?.id === m.id) await openDetail(m)
      } catch (e) { toast(e.message, 'bad') } finally { busy.value = '' }
    }

    async function setDefault(m) {
      try {
        await api(`/models/${m.id}/default`, { method: 'POST' })
        toast(`已把 ${m.name} 设为默认`, 'ok')
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    async function toggleEnabled(m) {
      try {
        await api(`/models/${m.id}`, { method: 'PATCH', body: { enabled: !m.enabled } })
        toast(m.enabled ? '已停用' : '已启用', 'ok')
        await reload()
        if (detail.value?.id === m.id) await openDetail(m)
      } catch (e) { toast(e.message, 'bad') }
    }

    async function remove() {
      const m = confirmDelete.value
      confirmDelete.value = null
      if (!m) return
      try {
        await api(`/models/${m.id}`, { method: 'DELETE' })
        toast(`已删除 ${m.name}`, 'ok')
        if (detail.value?.id === m.id) detail.value = null
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    function openCreate() {
      editing.value = null
      extra.value = { planId: '', tags: '', notes: '', enabled: true }
      showForm.value = true
    }

    function openEdit(m) {
      editing.value = m
      extra.value = {
        planId: m.planId || '',
        tags: (m.tags || []).join(', '),
        notes: m.notes || '',
        enabled: m.enabled,
      }
      showForm.value = true
    }

    async function onFormSaved(payload) {
      const id = payload?.id
      showForm.value = false
      if (!id) return
      try {
        await api(`/models/${id}`, {
          method: 'PATCH',
          body: {
            planId: extra.value.planId,
            tags: extra.value.tags.split(',').map(s => s.trim()).filter(Boolean),
            notes: extra.value.notes,
            enabled: extra.value.enabled,
          },
        })
        toast('已保存模型配置', 'ok')
      } catch (e) { toast(e.message, 'bad') }
      await reload()
    }

    async function reload() {
      const data = await api('/models')
      state.models = data.models
      emit('changed')
    }

    function setLayout(v) {
      layout.value = v
      localStorage.setItem('hub_models_layout_v2', v)
    }

    // SavedModelList 变更后刷新 hub 的 state.models，让卡片/表格/总览同步
    async function onListSave(e) {
      await reload()
      toast(e?.isEdit ? '已保存模型配置' : '已添加模型', 'ok')
    }
    async function onListDelete() {
      await reload()
      toast('已删除模型', 'ok')
    }
    async function onListCopy() {
      await reload()
      toast('已复制模型配置', 'ok')
    }
    async function onListImport(e) {
      await reload()
      toast(e?.imported ? `已导入 ${e.imported} 个模型${e.skipped ? `，跳过 ${e.skipped} 个` : ''}` : '没有可导入的新模型', e?.imported ? 'ok' : 'bad')
    }
    async function onListSetDefault(e) {
      await reload()
      if (!e?.auto) toast('已设为默认模型', 'ok')
    }
    async function onListReorder() {
      await reload()
    }
    async function onListAutoSwitch(e) {
      await reload()
      const name = e?.to?.displayName || e?.to?.modelName || ''
      if (name) toast(`默认模型不可用，已自动切换到 ${name}`, 'ok')
    }

    // 从总览页跳转过来时直接打开某个模型的详情
    function onOpenModelEvent(e) {
      const m = state.models.find(x => String(x.id) === String(e.detail))
      if (m) openDetail(m)
    }
    onMounted(() => window.addEventListener('hub:open-model', onOpenModelEvent))
    onBeforeUnmount(() => window.removeEventListener('hub:open-model', onOpenModelEvent))

    const formComponent = computed(() => ({
      render: () => h(AddModelForm, {
        apiBase: '/api/ai-model',
        theme: 'dark',
        locale: 'zh-CN',
        initial: editing.value ? {
          id: editing.value.id,
          endpoint: editing.value.endpoint,
          modelName: editing.value.model,
          displayName: editing.value.name,
          apiKey: '',
          hasAkSk: editing.value.hasAkSk,
        } : null,
        savedModels: state.models.map(m => ({ endpoint: m.endpoint, modelName: m.model, displayName: m.name })),
        savedProviders: [...new Set(state.models.map(m => m.endpoint))].map(endpoint => ({ endpoint, label: providerName(endpoint), icon: providerIconNameForEndpoint(endpoint) })),
        onSave: onFormSaved,
        onCancel: () => { showForm.value = false },
      }),
    }))

    return {
      q, providerFilter, statusFilter, planFilter, layout, providers, filtered, detail, probes,
      confirmDelete, showForm, editing, extra, busy, formComponent,
      planName, openDetail, test, setDefault, toggleEnabled, remove, openCreate, openEdit, lastCheckedText,
      onFormSaved, setLayout, onListSave, onListDelete, onListCopy, onListImport, onListSetDefault, onListReorder, onListAutoSwitch,
      fmt, providerGlyph, providerName, providerIcon, iconFailed, providerIconForEndpoint, state,
    }
  },
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h2>模型</h2>
          <p class="dim">共 {{ state.models.length }} 个模型<span v-if="layout !== 'list'"> · 显示 {{ filtered.length }} 个</span></p>
        </div>
        <div class="row gap">
          <div class="seg">
            <button :class="{ on: layout === 'list' }" @click="setLayout('list')">标准列表</button>
            <button :class="{ on: layout === 'grid' }" @click="setLayout('grid')">卡片</button>
            <button :class="{ on: layout === 'table' }" @click="setLayout('table')">表格</button>
          </div>
          <template v-if="layout !== 'list'">
            <button class="hbtn ghost" @click="$emit('test-all')"><Icon name="bolt" :size="15"/>全部检测</button>
            <button class="hbtn primary" @click="openCreate"><Icon name="plus" :size="15"/>添加模型</button>
          </template>
        </div>
      </header>

      <div v-if="layout !== 'list'" class="filters">
        <label class="hfield grow">
          <Icon name="search" :size="15"/>
          <input v-model="q" placeholder="搜索名称、模型 ID、接口地址、套餐、标签" />
        </label>
        <select v-model="providerFilter" class="hfield">
          <option value="">全部供应商</option>
          <option v-for="p in providers" :key="p.endpoint" :value="p.endpoint">{{ p.name }}</option>
        </select>
        <select v-model="planFilter" class="hfield">
          <option value="">全部套餐</option>
          <option v-for="p in state.plans" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
        <select v-model="statusFilter" class="hfield">
          <option value="">全部状态</option>
          <option value="ok">已连通</option>
          <option value="bad">未连通</option>
          <option value="idle">未检测</option>
          <option value="off">已停用</option>
        </select>
      </div>

      <SavedModelList
        v-if="layout === 'list'"
        api-base="/api/ai-model"
        theme="dark"
        locale="zh-CN"
        @save="onListSave"
        @delete="onListDelete"
        @copy="onListCopy"
        @import="onListImport"
        @set-default="onListSetDefault"
        @reorder="onListReorder"
        @auto-switch="onListAutoSwitch"
      />

      <Empty v-else-if="!filtered.length" icon="cpu" title="没有匹配的模型"
             hint="调整筛选条件，或者点右上角添加一个模型">
        <button class="hbtn primary" @click="openCreate"><Icon name="plus" :size="15"/>添加模型</button>
      </Empty>

      <div v-else-if="layout === 'grid'" class="cards">
        <article v-for="m in filtered" :key="m.id" class="card model" :class="{ off: !m.enabled, def: m.isDefault }">
          <div class="card-top">
            <div class="ident">
              <span class="glyph" :class="{ 'with-icon': providerIcon(m.endpoint) }">
                <img v-if="providerIcon(m.endpoint)" :src="providerIcon(m.endpoint)" :alt="providerName(m.endpoint)" @error="iconFailed[m.endpoint] = true"/>
                <template v-else>{{ providerGlyph(m.endpoint) }}</template>
              </span>
              <div class="ident-text">
                <h4 :title="m.name">{{ m.name }}</h4>
                <span class="dim small">{{ providerName(m.endpoint) }}</span>
              </div>
            </div>
            <StatusPill :ok="m.lastOk" :latency="m.lastLatencyMs" :testing="busy === m.id"/>
          </div>
          <div class="card-body">
            <code class="mono">{{ m.model }}</code>
            <div class="chips">
              <span v-if="m.isDefault" class="chip accent"><Icon name="star" :size="11"/>默认</span>
              <span v-if="m.planName" class="chip plan">{{ m.planName }}</span>
              <span v-for="t in m.tags" :key="t" class="chip">{{ t }}</span>
              <span v-if="!m.enabled" class="chip warn">已停用</span>
            </div>
            <p v-if="m.lastError" class="err-line" :title="m.lastError">{{ m.lastError }}</p>
          </div>
          <div class="card-foot">
            <span class="dim small">{{ lastCheckedText(m) }}</span>
            <div class="row gap xs">
              <button class="hbtn ghost xs" @click="test(m)" :disabled="busy === m.id">测试</button>
              <button class="hbtn ghost xs" @click="openDetail(m)">详情</button>
              <button class="hbtn ghost xs" @click="openEdit(m)">编辑</button>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="surface table-wrap">
        <table>
          <thead>
            <tr><th>名称</th><th>模型 ID</th><th>供应商</th><th>套餐</th><th>状态</th><th>延迟</th><th>最近检测</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="m in filtered" :key="m.id" @click="openDetail(m)">
              <td>
                <strong>{{ m.name }}</strong>
                <span v-if="m.isDefault" class="chip accent">默认</span>
                <span v-if="!m.enabled" class="chip warn">停用</span>
              </td>
              <td><code class="mono">{{ m.model }}</code></td>
              <td class="dim">
                <span class="prov-cell">
                  <span class="glyph sm" :class="{ 'with-icon': providerIcon(m.endpoint) }">
                    <img v-if="providerIcon(m.endpoint)" :src="providerIcon(m.endpoint)" :alt="providerName(m.endpoint)" @error="iconFailed[m.endpoint] = true"/>
                    <template v-else>{{ providerGlyph(m.endpoint) }}</template>
                  </span>
                  {{ providerName(m.endpoint) }}
                </span>
              </td>
              <td class="dim">{{ m.planName || '—' }}</td>
              <td><StatusPill :ok="m.lastOk" :latency="m.lastLatencyMs" :testing="busy === m.id"/></td>
              <td class="num">{{ fmt.latency(m.lastLatencyMs) }}</td>
              <td class="dim">{{ lastCheckedText(m) }}</td>
              <td class="right" @click.stop>
                <button class="hbtn ghost xs" @click="test(m)">测试</button>
                <button class="hbtn ghost xs" @click="openEdit(m)">编辑</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <Drawer v-if="detail" :title="detail.name" :subtitle="providerName(detail.endpoint) + ' · ' + detail.model" @close="detail = null">
        <div class="detail">
          <div class="detail-row">
            <StatusPill :ok="detail.lastOk" :latency="detail.lastLatencyMs" :testing="busy === detail.id"/>
            <span class="dim small">最近检测 {{ detail.lastCheckedAt ? fmt.time(detail.lastCheckedAt) : '—' }}</span>
          </div>

          <section class="block">
            <h5>响应延迟趋势</h5>
            <Sparkline :points="probes" :width="420" :height="90"/>
            <p v-if="detail.lastError" class="err-line">{{ detail.lastError }}</p>
          </section>

          <section class="block">
            <h5>基础信息</h5>
            <dl class="kv">
              <dt>供应商</dt><dd>
                <span class="prov-cell">
                  <span class="glyph sm" :class="{ 'with-icon': providerIcon(detail.endpoint) }">
                    <img v-if="providerIcon(detail.endpoint)" :src="providerIcon(detail.endpoint)" :alt="providerName(detail.endpoint)" @error="iconFailed[detail.endpoint] = true"/>
                    <template v-else>{{ providerGlyph(detail.endpoint) }}</template>
                  </span>
                  {{ providerName(detail.endpoint) }}
                </span>
              </dd>
              <dt>接口地址</dt><dd><code class="mono">{{ detail.endpoint }}</code></dd>
              <dt>模型 ID</dt><dd><code class="mono">{{ detail.model }}</code></dd>
              <dt>凭据</dt><dd>{{ detail.apiKeyMasked || '未配置' }}<span v-if="detail.hasAkSk" class="dim"> · 含 AK/SK</span></dd>
              <dt>套餐</dt><dd>{{ detail.planName || '未归属套餐' }}</dd>
              <dt>标签</dt><dd><span v-if="detail.tags?.length" class="chips"><span v-for="t in detail.tags" :key="t" class="chip">{{ t }}</span></span><span v-else class="dim">—</span></dd>
              <dt>备注</dt><dd class="pre">{{ detail.notes || '—' }}</dd>
              <dt>创建时间</dt><dd class="dim">{{ fmt.time(detail.createdAt) }}</dd>
            </dl>
          </section>

          <section class="block actions">
            <button class="hbtn primary" @click="test(detail)" :disabled="busy === detail.id"><Icon name="bolt" :size="15"/>测试连通</button>
            <button class="hbtn ghost" @click="openEdit(detail)"><Icon name="edit" :size="15"/>编辑</button>
            <button v-if="!detail.isDefault" class="hbtn ghost" @click="setDefault(detail)"><Icon name="star" :size="15"/>设为默认</button>
            <button class="hbtn ghost" @click="toggleEnabled(detail)">{{ detail.enabled ? '停用' : '启用' }}</button>
            <button class="hbtn danger" @click="confirmDelete = detail"><Icon name="trash" :size="15"/>删除</button>
          </section>
        </div>
      </Drawer>

      <Modal v-if="showForm" :title="editing ? '编辑模型' : '添加模型'" wide @close="showForm = false">
        <div class="form-extra">
          <div class="amf-scope">
            <component :is="formComponent"/>
          </div>
          <div class="extra-grid">
            <label class="hfield block">
              <span>归属套餐（Token Plan）</span>
              <select v-model="extra.planId">
                <option value="">不归属套餐</option>
                <option v-for="p in state.plans" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
            </label>
            <label class="hfield block">
              <span>标签（逗号分隔）</span>
              <input v-model="extra.tags" placeholder="例如：主力, 编程, 便宜" />
            </label>
            <label class="hfield block wide">
              <span>备注</span>
              <input v-model="extra.notes" placeholder="额度、限流、适用场景等备注" />
            </label>
            <label class="check">
              <input type="checkbox" v-model="extra.enabled" />
              <span>启用（停用后对外 API 与列表都不再暴露）</span>
            </label>
          </div>
        </div>
      </Modal>

      <Confirm v-if="confirmDelete" title="删除模型" danger confirmText="删除"
               :message="'确定删除「' + confirmDelete.name + '」？该模型的探测历史会一并删除，且无法恢复。'"
               @close="confirmDelete = null" @confirm="remove"/>
    </div>
  `,
})
