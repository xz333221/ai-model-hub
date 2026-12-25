// 调用日志：按密钥/模型/状态/时间筛选，分页查看。
import { defineComponent, ref, computed, onMounted, watch } from '/vendor/vue.esm-browser.prod.js'
import { state, api, toast, fmt } from '../core.js'
import { Icon, Empty } from '../ui.js'

export const LogsView = defineComponent({
  name: 'LogsView',
  components: { Icon, Empty },
  setup() {
    const filters = ref({ keyId: '', modelId: '', status: '', since: '' })
    const page = ref(0)
    const pageSize = 50
    const loading = ref(false)

    const totalPages = computed(() => Math.max(1, Math.ceil((state.logs.total || 0) / pageSize)))

    async function load() {
      loading.value = true
      try {
        const data = await api('/logs', {
          query: { ...filters.value, limit: pageSize, offset: page.value * pageSize },
        })
        state.logs = data
      } catch (e) { toast(e.message, 'bad') } finally { loading.value = false }
    }

    function resetFilters() {
      filters.value = { keyId: '', modelId: '', status: '', since: '' }
      page.value = 0
      load()
    }

    watch(() => ({ ...filters.value }), () => { page.value = 0; load() }, { deep: true })
    onMounted(load)

    return { filters, page, pageSize, totalPages, loading, load, resetFilters, fmt, state }
  },
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h2>调用日志</h2>
          <p class="dim">每一次通过中心密钥发起的模型调用，含耗时、token 与来源 IP</p>
        </div>
        <button class="hbtn ghost" @click="load" :disabled="loading"><Icon name="refresh" :size="15"/>刷新</button>
      </header>

      <div class="filters">
        <select v-model="filters.keyId" class="hfield">
          <option value="">全部密钥</option>
          <option v-for="k in state.keys" :key="k.id" :value="k.id">{{ k.name }}</option>
        </select>
        <select v-model="filters.modelId" class="hfield">
          <option value="">全部模型</option>
          <option v-for="m in state.models" :key="m.id" :value="m.id">{{ m.name }}</option>
        </select>
        <select v-model="filters.status" class="hfield">
          <option value="">全部状态</option>
          <option value="ok">成功</option>
          <option value="error">失败</option>
        </select>
        <input v-model="filters.since" class="hfield" type="date" title="起始日期" />
        <button class="hbtn ghost" @click="resetFilters">重置</button>
        <span class="dim small">共 {{ state.logs.total }} 条</span>
      </div>

      <Empty v-if="!state.logs.logs.length" icon="pulse" title="没有调用记录"
             hint="用中心密钥调用一次 /v1/chat/completions 就会出现在这里"/>

      <div v-else class="surface table-wrap">
        <table>
          <thead>
            <tr><th>时间</th><th>密钥</th><th>模型</th><th>状态</th><th>耗时</th><th>Tokens</th><th>来源 IP</th><th>错误</th></tr>
          </thead>
          <tbody>
            <tr v-for="l in state.logs.logs" :key="l.id">
              <td class="dim nowrap">{{ fmt.time(l.createdAt) }}</td>
              <td>{{ l.clientKeyName || '—' }}</td>
              <td><code class="mono">{{ l.modelName || '—' }}</code></td>
              <td>
                <span class="pill" :class="l.status >= 200 && l.status < 400 ? 'ok' : 'bad'">
                  <i class="dot"></i>{{ l.status || 'ERR' }}{{ l.stream ? ' · 流式' : '' }}
                </span>
              </td>
              <td class="num">{{ fmt.latency(l.latencyMs) }}</td>
              <td class="num">{{ fmt.num((l.promptTokens || 0) + (l.completionTokens || 0)) }}</td>
              <td class="dim">{{ l.sourceIp || '—' }}</td>
              <td class="dim truncate" :title="l.error">{{ l.error || '—' }}</td>
            </tr>
          </tbody>
        </table>
        <div class="pager">
          <button class="hbtn ghost xs" :disabled="page === 0" @click="page--; load()">上一页</button>
          <span class="dim small">第 {{ page + 1 }} / {{ totalPages }} 页</span>
          <button class="hbtn ghost xs" :disabled="page + 1 >= totalPages" @click="page++; load()">下一页</button>
        </div>
      </div>
    </div>
  `,
})
