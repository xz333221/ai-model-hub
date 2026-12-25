// 访问密钥：签发中心密钥（只显示一次）、限定模型范围、轮换、停用与删除。
import { defineComponent, ref, computed } from '/vendor/vue.esm-browser.prod.js'
import { state, api, toast, fmt } from '../core.js'
import { Icon, Modal, Confirm, Empty, CopyField } from '../ui.js'

const SCOPES = [
  { value: 'models:read', label: '读取模型与供应商目录' },
  { value: 'chat:invoke', label: '调用模型（chat/completions）' },
]

export const KeysView = defineComponent({
  name: 'KeysView',
  components: { Icon, Modal, Confirm, Empty, CopyField },
  setup() {
    const showForm = ref(false)
    const created = ref(null)
    const confirmDelete = ref(null)
    const confirmRotate = ref(null)
    const form = ref({ name: '', note: '', expiresAt: '', scopes: ['models:read', 'chat:invoke'], allowModels: '*' })

    const allSelected = computed(() => form.value.allowModels === '*')

    function toggleModel(id) {
      const current = form.value.allowModels === '*' ? [] : form.value.allowModels.split(',').filter(Boolean)
      const next = current.includes(id) ? current.filter(x => x !== id) : [...current, id]
      form.value.allowModels = next.length ? next.join(',') : '*'
    }

    function openCreate() {
      form.value = { name: '', note: '', expiresAt: '', scopes: ['models:read', 'chat:invoke'], allowModels: '*' }
      showForm.value = true
    }

    async function create() {
      try {
        const res = await api('/keys', { method: 'POST', body: form.value })
        showForm.value = false
        created.value = res
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    async function rotate() {
      const k = confirmRotate.value
      confirmRotate.value = null
      if (!k) return
      try {
        created.value = await api(`/keys/${k.id}/rotate`, { method: 'POST' })
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    async function toggle(k) {
      try {
        await api(`/keys/${k.id}`, { method: 'PATCH', body: { enabled: !k.enabled } })
        toast(k.enabled ? '已停用' : '已启用', 'ok')
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    async function remove() {
      const k = confirmDelete.value
      confirmDelete.value = null
      if (!k) return
      try {
        await api(`/keys/${k.id}`, { method: 'DELETE' })
        toast('密钥已删除', 'ok')
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    async function reload() {
      state.keys = (await api('/keys')).keys
    }

    function scopeLabel(s) {
      return SCOPES.find(x => x.value === s)?.label || s
    }

    function allowLabel(k) {
      if (k.allowModels === '*') return '全部模型'
      const names = k.allowModels.split(',').map(id => state.models.find(m => String(m.id) === id.trim())?.name || id)
      return `${names.length} 个模型`
    }

    return { SCOPES, state, showForm, created, confirmDelete, confirmRotate, form, allSelected, toggleModel, openCreate, create, rotate, toggle, remove, scopeLabel, allowLabel, fmt }
  },
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h2>访问密钥</h2>
          <p class="dim">给其它设备或应用签发中心密钥；对方只拿到 ak_ 开头的一把钥匙，真实供应商凭据不出库</p>
        </div>
        <button class="hbtn primary" @click="openCreate"><Icon name="plus" :size="15"/>新建密钥</button>
      </header>

      <Empty v-if="!state.keys.length" icon="key" title="还没有中心密钥"
             hint="新建一把密钥，把它填到任何支持 OpenAI 兼容接口的应用里，Base URL 用 https://ai.flowdash.cn/v1">
        <button class="hbtn primary" @click="openCreate"><Icon name="plus" :size="15"/>新建密钥</button>
      </Empty>

      <div v-else class="surface table-wrap">
        <table>
          <thead>
            <tr><th>名称</th><th>前缀</th><th>权限</th><th>模型范围</th><th>调用</th><th>最近使用</th><th>状态</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="k in state.keys" :key="k.id">
              <td>
                <strong>{{ k.name }}</strong>
                <div v-if="k.note" class="dim small">{{ k.note }}</div>
              </td>
              <td><code class="mono">{{ k.prefix }}••••</code></td>
              <td>
                <div class="chips">
                  <span v-for="s in k.scopes" :key="s" class="chip">{{ scopeLabel(s) }}</span>
                </div>
              </td>
              <td class="dim">{{ allowLabel(k) }}</td>
              <td class="num">{{ fmt.num(k.usage?.calls) }}<span class="dim small"> 次 · {{ fmt.compact(k.usage?.tokens) }}</span></td>
              <td class="dim">
                {{ k.lastUsedAt ? fmt.ago(k.lastUsedAt) : '从未' }}
                <div v-if="k.lastUsedIp" class="small">{{ k.lastUsedIp }}</div>
              </td>
              <td>
                <span class="pill" :class="k.enabled ? 'ok' : 'bad'"><i class="dot"></i>{{ k.enabled ? '启用' : '已停用' }}</span>
                <div v-if="k.expiresAt" class="dim small">到期 {{ k.expiresAt }}</div>
              </td>
              <td class="right nowrap">
                <button class="hbtn ghost xs" @click="toggle(k)">{{ k.enabled ? '停用' : '启用' }}</button>
                <button class="hbtn ghost xs" @click="confirmRotate = k">轮换</button>
                <button class="hbtn danger xs" @click="confirmDelete = k">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <Modal v-if="showForm" title="新建中心密钥" @close="showForm = false">
        <div class="form-grid">
          <label class="hfield block wide"><span>名称 *</span><input v-model="form.name" placeholder="例如：MacBook / 家里的 NAS / 某个应用" /></label>
          <label class="hfield block"><span>备注</span><input v-model="form.note" placeholder="用途说明（可选）" /></label>
          <label class="hfield block"><span>到期日期（可选）</span><input v-model="form.expiresAt" placeholder="2027-01-01" /></label>
          <div class="hfield block wide">
            <span>权限</span>
            <label v-for="s in SCOPES" :key="s.value" class="check">
              <input type="checkbox" :value="s.value" v-model="form.scopes"/>
              <span>{{ s.label }}</span>
            </label>
          </div>
          <div class="hfield block wide">
            <span>可调用的模型</span>
            <label class="check"><input type="checkbox" :checked="allSelected" @change="form.allowModels = '*'"/><span>全部模型</span></label>
            <div v-if="!allSelected" class="chips selectable">
              <button v-for="m in state.models" :key="m.id" class="chip"
                      :class="{ on: form.allowModels.split(',').includes(String(m.id)) }"
                      @click="toggleModel(String(m.id))">{{ m.name }}</button>
            </div>
          </div>
        </div>
        <template #footer>
          <button class="hbtn ghost" @click="showForm = false">取消</button>
          <button class="hbtn primary" @click="create">创建</button>
        </template>
      </Modal>

      <Modal v-if="created" title="密钥已生成" @close="created = null">
        <p class="dim">请立即复制保存，关闭后无法再次查看完整密钥。</p>
        <CopyField :value="created.key" label="完整密钥"/>
        <div class="hint-box">
          <p>在任意 OpenAI 兼容客户端里填：</p>
          <code class="mono block">Base URL: https://ai.flowdash.cn/v1
API Key:  {{ created.key }}</code>
        </div>
        <template #footer>
          <button class="hbtn primary" @click="created = null">我已保存</button>
        </template>
      </Modal>

      <Confirm v-if="confirmRotate" title="轮换密钥" danger confirmText="轮换"
               :message="'轮换后旧密钥立即失效，使用「' + confirmRotate.name + '」的应用需要更新配置。'"
               @close="confirmRotate = null" @confirm="rotate"/>
      <Confirm v-if="confirmDelete" title="删除密钥" danger confirmText="删除"
               :message="'确定删除密钥「' + confirmDelete.name + '」？使用它的应用会立刻失效。'"
               @close="confirmDelete = null" @confirm="remove"/>
    </div>
  `,
})
