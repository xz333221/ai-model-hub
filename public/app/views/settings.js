// 系统设置：与 zen-gitsync 双向同步、备份导出、日志清理。
import { defineComponent, ref } from '/vendor/vue.esm-browser.prod.js'
import { api, toast, fmt } from '../core.js'
import { Icon, Confirm } from '../ui.js'

export const SettingsView = defineComponent({
  name: 'SettingsView',
  components: { Icon, Confirm },
  setup() {
    const preview = ref(null)
    const busy = ref('')
    const confirmExport = ref(false)
    const keep = ref(5000)

    async function loadPreview() {
      busy.value = 'preview'
      try { preview.value = await api('/sync/zen/preview') } catch (e) { toast(e.message, 'bad') } finally { busy.value = '' }
    }

    async function importZen() {
      busy.value = 'import'
      try {
        const r = await api('/sync/zen/import', { method: 'POST' })
        toast(`导入 ${r.imported} 个，跳过 ${r.skipped} 个`, 'ok')
        await loadPreview()
      } catch (e) { toast(e.message, 'bad') } finally { busy.value = '' }
    }

    async function exportZen() {
      confirmExport.value = false
      busy.value = 'export'
      try {
        const r = await api('/sync/zen/export', { method: 'POST' })
        toast(`已回写 ${r.synced} 个模型，保留本机独有 ${r.keptLocal} 个；备份：${r.backupPath}`, 'ok', 6000)
      } catch (e) { toast(e.message, 'bad') } finally { busy.value = '' }
    }

    async function downloadBackup() {
      try {
        const data = await api('/backup/export')
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = `ai-model-hub-backup-${new Date().toISOString().slice(0, 10)}.json`
        a.click()
        URL.revokeObjectURL(a.href)
        toast('备份已下载（不含中心密钥明文与密码）', 'ok')
      } catch (e) { toast(e.message, 'bad') }
    }

    async function prune() {
      try {
        await api('/logs/prune', { method: 'POST', body: { keep: Number(keep.value) || 5000 } })
        toast('日志已清理', 'ok')
      } catch (e) { toast(e.message, 'bad') }
    }

    return { preview, busy, confirmExport, keep, loadPreview, importZen, exportZen, downloadBackup, prune, fmt }
  },
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h2>系统</h2>
          <p class="dim">与 zen-gitsync 双向同步、备份与日志维护</p>
        </div>
      </header>

      <section class="surface pad">
        <div class="surface-head">
          <div>
            <h3>与 zen-gitsync 同步</h3>
            <p class="dim small">导入：把本机 zen-gitsync 里的模型读进来；回写：把这里启用的模型写回 zen-gitsync（自动备份原配置）</p>
          </div>
          <button class="hbtn ghost" @click="loadPreview" :disabled="busy === 'preview'"><Icon name="refresh" :size="15"/>预览</button>
        </div>

        <div v-if="preview" class="sync-preview">
          <p class="dim small">配置文件：<code class="mono">{{ preview.path }}</code> · 共 {{ preview.total }} 个模型</p>
          <table class="inner">
            <thead><tr><th>名称</th><th>模型</th><th>接口地址</th><th>凭据</th><th>动作</th></tr></thead>
            <tbody>
              <tr v-for="(it, i) in preview.items" :key="i">
                <td>{{ it.name }}</td>
                <td><code class="mono">{{ it.model }}</code></td>
                <td class="dim truncate" :title="it.endpoint">{{ it.endpoint }}</td>
                <td class="dim">{{ it.apiKeyMasked || '—' }}</td>
                <td>
                  <span class="pill" :class="it.action === 'import' ? 'ok' : it.action === 'exists' ? 'idle' : 'bad'">
                    <i class="dot"></i>{{ it.action === 'import' ? '可导入' : it.action === 'exists' ? '已存在' : '跳过' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="row gap end">
            <button class="hbtn primary" @click="importZen" :disabled="busy === 'import'">导入这些模型</button>
          </div>
        </div>
        <p v-else class="dim small pad">点「预览」查看本机 zen-gitsync 配置里有哪些模型</p>

        <div class="row gap end">
          <button class="hbtn ghost" @click="confirmExport = true">回写到 zen-gitsync</button>
        </div>
      </section>

      <section class="surface pad">
        <div class="surface-head">
          <div>
            <h3>备份</h3>
            <p class="dim small">导出模型、套餐、白名单与设置（不含中心密钥明文与密码）</p>
          </div>
          <button class="hbtn ghost" @click="downloadBackup"><Icon name="down" :size="15"/>下载备份 JSON</button>
        </div>
      </section>

      <section class="surface pad">
        <div class="surface-head">
          <div>
            <h3>日志清理</h3>
            <p class="dim small">调用日志只保留最近 N 条，避免数据库无限增长</p>
          </div>
          <div class="row gap">
            <input v-model="keep" class="hfield narrow" type="number" min="100" step="500"/>
            <button class="hbtn ghost" @click="prune">清理</button>
          </div>
        </div>
      </section>

      <Confirm v-if="confirmExport" title="回写到 zen-gitsync" confirmText="回写"
               message="会用这里启用的模型覆盖 zen-gitsync 配置里同名的模型，并保留它本地独有的模型。原配置会先自动备份。"
               @close="confirmExport = false" @confirm="exportZen"/>
    </div>
  `,
})
