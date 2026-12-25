// 套餐（Token Plan）：额度、价格、续费/到期时间与归属模型。
import { defineComponent, ref, computed } from '/vendor/vue.esm-browser.prod.js'
import { state, api, toast, fmt } from '../core.js'
import { Icon, Modal, Confirm, Empty } from '../ui.js'

const KINDS = [
  { value: 'token-plan', label: 'Token Plan' },
  { value: 'subscription', label: '订阅制' },
  { value: 'payg', label: '按量计费' },
  { value: 'free', label: '免费额度' },
]

export const PlansView = defineComponent({
  name: 'PlansView',
  components: { Icon, Modal, Confirm, Empty },
  setup() {
    const showForm = ref(false)
    const editing = ref(null)
    const confirmDelete = ref(null)
    const form = ref(blank())

    function blank() {
      return { name: '', provider: '', endpoint: '', kind: 'token-plan', quota: '', price: '', renewsAt: '', expiresAt: '', notes: '' }
    }

    const withModels = computed(() => state.plans.map(p => ({
      ...p,
      models: state.models.filter(m => m.planId === p.id),
    })))

    function kindLabel(kind) {
      return KINDS.find(k => k.value === kind)?.label || kind
    }

    function daysLeft(date) {
      if (!date) return null
      const diff = Date.parse(date) - Date.now()
      if (Number.isNaN(diff)) return null
      return Math.ceil(diff / 86400000)
    }

    function openCreate() {
      editing.value = null
      form.value = blank()
      showForm.value = true
    }

    function openEdit(p) {
      editing.value = p
      form.value = { ...p }
      showForm.value = true
    }

    async function save() {
      try {
        if (editing.value) await api(`/plans/${editing.value.id}`, { method: 'PUT', body: form.value })
        else await api('/plans', { method: 'POST', body: form.value })
        toast('套餐已保存', 'ok')
        showForm.value = false
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    async function remove() {
      const p = confirmDelete.value
      confirmDelete.value = null
      if (!p) return
      try {
        await api(`/plans/${p.id}`, { method: 'DELETE' })
        toast('套餐已删除', 'ok')
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    async function reload() {
      state.plans = (await api('/plans')).plans
      const models = (await api('/models')).models
      state.models = models
    }

    return { KINDS, state, showForm, editing, confirmDelete, form, withModels, kindLabel, daysLeft, openCreate, openEdit, save, remove, fmt }
  },
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h2>套餐</h2>
          <p class="dim">把模型归到 Token Plan / 订阅下，记录额度、价格与到期时间</p>
        </div>
        <button class="hbtn primary" @click="openCreate"><Icon name="plus" :size="15"/>新建套餐</button>
      </header>

      <Empty v-if="!withModels.length" icon="wallet" title="还没有套餐"
             hint="把同一供应商买的一批模型归到一个套餐下，额度与到期时间一目了然">
        <button class="hbtn primary" @click="openCreate"><Icon name="plus" :size="15"/>新建套餐</button>
      </Empty>

      <div v-else class="cards wide">
        <article v-for="p in withModels" :key="p.id" class="card plan">
          <div class="card-top">
            <div>
              <h4>{{ p.name }}</h4>
              <span class="dim small">{{ p.provider || '未填写供应商' }} · {{ kindLabel(p.kind) }}</span>
            </div>
            <span v-if="p.expiresAt" class="pill" :class="daysLeft(p.expiresAt) <= 14 ? 'warn' : 'ok'">
              <i class="dot"></i>{{ daysLeft(p.expiresAt) >= 0 ? daysLeft(p.expiresAt) + ' 天后到期' : '已到期' }}
            </span>
          </div>
          <div class="card-body">
            <dl class="kv compact">
              <dt>额度</dt><dd>{{ p.quota || '—' }}</dd>
              <dt>价格</dt><dd>{{ p.price || '—' }}</dd>
              <dt>续费 / 重置</dt><dd>{{ p.renewsAt || '—' }}</dd>
              <dt>到期</dt><dd>{{ p.expiresAt || '—' }}</dd>
            </dl>
            <p v-if="p.notes" class="note">{{ p.notes }}</p>
            <div class="chips">
              <span v-for="m in p.models" :key="m.id" class="chip">{{ m.name }}</span>
              <span v-if="!p.models.length" class="dim small">还没有模型归属这个套餐</span>
            </div>
          </div>
          <div class="card-foot">
            <span class="dim small">{{ p.models.length }} 个模型</span>
            <div class="row gap xs">
              <button class="hbtn ghost xs" @click="openEdit(p)">编辑</button>
              <button class="hbtn danger xs" @click="confirmDelete = p">删除</button>
            </div>
          </div>
        </article>
      </div>

      <Modal v-if="showForm" :title="editing ? '编辑套餐' : '新建套餐'" @close="showForm = false">
        <div class="form-grid">
          <label class="hfield block"><span>套餐名称 *</span><input v-model="form.name" placeholder="例如：火山方舟 Coding Plan" /></label>
          <label class="hfield block"><span>供应商</span><input v-model="form.provider" placeholder="例如：火山方舟" /></label>
          <label class="hfield block"><span>类型</span>
            <select v-model="form.kind">
              <option v-for="k in KINDS" :key="k.value" :value="k.value">{{ k.label }}</option>
            </select>
          </label>
          <label class="hfield block"><span>关联接口地址（可选）</span><input v-model="form.endpoint" placeholder="https://..." /></label>
          <label class="hfield block"><span>额度</span><input v-model="form.quota" placeholder="例如：每月 5 亿 tokens" /></label>
          <label class="hfield block"><span>价格</span><input v-model="form.price" placeholder="例如：¥199/月" /></label>
          <label class="hfield block"><span>续费 / 重置日期</span><input v-model="form.renewsAt" placeholder="2026-01-01" /></label>
          <label class="hfield block"><span>到期日期</span><input v-model="form.expiresAt" placeholder="2027-01-01" /></label>
          <label class="hfield block wide"><span>备注</span><input v-model="form.notes" placeholder="限流规则、发票、注意事项" /></label>
        </div>
        <template #footer>
          <button class="hbtn ghost" @click="showForm = false">取消</button>
          <button class="hbtn primary" @click="save">保存</button>
        </template>
      </Modal>

      <Confirm v-if="confirmDelete" title="删除套餐" danger confirmText="删除"
               :message="'确定删除套餐「' + confirmDelete.name + '」？归属它的模型会变成「未归属套餐」。'"
               @close="confirmDelete = null" @confirm="remove"/>
    </div>
  `,
})
