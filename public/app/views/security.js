// 安全：IP 白名单 + 管理密码 + 当前会话。
import { defineComponent, ref } from '/vendor/vue.esm-browser.prod.js'
import { state, api, toast } from '../core.js'
import { Icon, Confirm } from '../ui.js'

export const SecurityView = defineComponent({
  name: 'SecurityView',
  components: { Icon, Confirm },
  setup() {
    const rule = ref('')
    const note = ref('')
    const confirmDelete = ref(null)
    const pw = ref({ current: '', next: '', repeat: '' })
    const savingPw = ref(false)

    async function reload() {
      state.whitelist = await api('/ip-whitelist')
    }

    async function addRule() {
      if (!rule.value.trim()) return toast('请输入 IP 或 CIDR', 'bad')
      try {
        await api('/ip-whitelist', { method: 'POST', body: { rule: rule.value, note: note.value } })
        rule.value = ''; note.value = ''
        toast('已添加白名单规则', 'ok')
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    async function addCurrent() {
      try {
        const r = await api('/ip-whitelist/current', { method: 'POST' })
        toast(r.existed ? '当前 IP 已在白名单中' : `已添加 ${r.rule}`, 'ok')
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    async function toggle(e) {
      const enabled = e.target.checked
      try {
        await api('/ip-whitelist/toggle', { method: 'POST', body: { enabled } })
        toast(enabled ? '已启用 IP 白名单' : '已关闭 IP 白名单', 'ok')
        await reload()
      } catch (err) {
        e.target.checked = !enabled
        toast(err.message, 'bad')
      }
    }

    async function remove() {
      const r = confirmDelete.value
      confirmDelete.value = null
      if (!r) return
      try {
        await api(`/ip-whitelist/${r.id}`, { method: 'DELETE' })
        toast('已删除规则', 'ok')
        await reload()
      } catch (e) { toast(e.message, 'bad') }
    }

    async function changePassword() {
      if (pw.value.next.length < 8) return toast('新密码至少 8 位', 'bad')
      if (pw.value.next !== pw.value.repeat) return toast('两次输入的新密码不一致', 'bad')
      savingPw.value = true
      try {
        await api('/security/password', { method: 'POST', body: { current: pw.value.current, next: pw.value.next } })
        pw.value = { current: '', next: '', repeat: '' }
        toast('管理密码已更新', 'ok')
      } catch (e) { toast(e.message, 'bad') } finally { savingPw.value = false }
    }

    return { state, rule, note, confirmDelete, pw, savingPw, addRule, addCurrent, toggle, remove, changePassword }
  },
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h2>安全</h2>
          <p class="dim">控制谁能访问管理端与模型 API，以及管理密码</p>
        </div>
      </header>

      <section class="surface pad">
        <div class="surface-head">
          <div>
            <h3>IP 白名单</h3>
            <p class="dim small">开启后，只有白名单内的 IP 能访问管理端（/api/*）与模型 API（/v1/*）；本机回环始终放行</p>
          </div>
          <label class="switch">
            <input type="checkbox" :checked="state.whitelist.enabled" @change="toggle"/>
            <span class="track"><span class="thumb"></span></span>
            <span>{{ state.whitelist.enabled ? '已启用' : '未启用' }}</span>
          </label>
        </div>

        <div class="ip-current">
          <div>
            <span class="dim small">当前访问 IP</span>
            <strong class="mono">{{ state.whitelist.currentIp || '—' }}</strong>
            <span class="dim small">经转发机进入时，这里是真实客户端 IP（X-Real-IP）</span>
          </div>
          <button class="hbtn ghost" @click="addCurrent"><Icon name="plus" :size="15"/>把当前 IP 加入白名单</button>
        </div>

        <div class="ip-add">
          <input v-model="rule" class="hfield" placeholder="1.2.3.4 或 192.168.3.0/24" @keydown.enter="addRule"/>
          <input v-model="note" class="hfield" placeholder="备注（可选，如 家里宽带）" @keydown.enter="addRule"/>
          <button class="hbtn primary" @click="addRule">添加</button>
        </div>
        <p class="dim small">支持 IPv4 / IPv6 / CIDR。常用：家里公网 IP、局域网 192.168.3.0/24、ZeroTier 172.27.0.0/16。宽带 IP 变了会被挡在外面，记得留一条局域网规则。</p>

        <table v-if="state.whitelist.entries.length" class="inner">
          <thead><tr><th>IP / CIDR</th><th>备注</th><th>添加时间</th><th></th></tr></thead>
          <tbody>
            <tr v-for="e in state.whitelist.entries" :key="e.id">
              <td><code class="mono">{{ e.rule }}</code></td>
              <td class="dim">{{ e.note || '—' }}</td>
              <td class="dim">{{ e.createdAt?.slice(0, 19).replace('T', ' ') }}</td>
              <td class="right"><button class="hbtn danger xs" @click="confirmDelete = e">删除</button></td>
            </tr>
          </tbody>
        </table>
        <p v-else class="dim small pad">还没有白名单规则</p>
      </section>

      <section class="surface pad">
        <div class="surface-head">
          <div>
            <h3>管理密码</h3>
            <p class="dim small">当前登录 IP：{{ state.session?.ip || '—' }}，会话 {{ state.session?.expiresAt ? state.session.expiresAt.slice(0, 16).replace('T', ' ') : '—' }} 到期</p>
          </div>
        </div>
        <div class="form-grid">
          <label class="hfield block"><span>当前密码</span><input type="password" v-model="pw.current" autocomplete="current-password"/></label>
          <label class="hfield block"><span>新密码（至少 8 位）</span><input type="password" v-model="pw.next" autocomplete="new-password"/></label>
          <label class="hfield block"><span>重复新密码</span><input type="password" v-model="pw.repeat" autocomplete="new-password"/></label>
        </div>
        <div class="row end">
          <button class="hbtn primary" :disabled="savingPw" @click="changePassword">更新密码</button>
        </div>
      </section>

      <Confirm v-if="confirmDelete" title="删除白名单规则" danger confirmText="删除"
               :message="'确定删除规则「' + confirmDelete.rule + '」？'"
               @close="confirmDelete = null" @confirm="remove"/>
    </div>
  `,
})
