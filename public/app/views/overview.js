// 总览：关键指标、调用趋势、异常与即将到期的套餐。
import { defineComponent, computed } from '/vendor/vue.esm-browser.prod.js'
import { state, fmt, providerName } from '../core.js'
import { Icon, BarChart, Empty, StatusPill } from '../ui.js'

export const OverviewView = defineComponent({
  name: 'OverviewView',
  components: { Icon, BarChart, Empty, StatusPill },
  setup() {
    const ov = computed(() => state.overview || {})
    const models = computed(() => state.models || [])
    const healthy = computed(() => models.value.filter(m => m.lastOk))
    const slow = computed(() => [...models.value]
      .filter(m => m.lastLatencyMs != null)
      .sort((a, b) => b.lastLatencyMs - a.lastLatencyMs)
      .slice(0, 5))
    const untested = computed(() => models.value.filter(m => m.enabled && !m.lastOk && m.lastLatencyMs == null && !m.lastCheckedAt))
    return { ov, models, healthy, slow, untested, fmt, providerName }
  },
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h2>总览</h2>
          <p class="dim">所有模型、套餐与中心密钥的运行状态一屏看完</p>
        </div>
        <div class="row gap">
          <button class="hbtn ghost" @click="$emit('go', 'models')"><Icon name="cpu" :size="15"/>管理模型</button>
          <button class="hbtn primary" @click="$emit('test-all')"><Icon name="bolt" :size="15"/>全部检测</button>
        </div>
      </header>

      <section class="tiles">
        <div class="tile">
          <span class="tile-label">模型总数</span>
          <strong>{{ ov.models?.total ?? 0 }}</strong>
          <span class="dim small">启用 {{ ov.models?.enabled ?? 0 }} · 连通 {{ ov.models?.ok ?? 0 }}</span>
        </div>
        <div class="tile">
          <span class="tile-label">平均响应延迟</span>
          <strong>{{ fmt.latency(ov.models?.avgLatencyMs) }}</strong>
          <span class="dim small">最近一次探测的平均值</span>
        </div>
        <div class="tile">
          <span class="tile-label">24 小时调用</span>
          <strong>{{ fmt.num(ov.day?.calls) }}</strong>
          <span class="dim small">{{ fmt.compact(ov.day?.tokens) }} tokens · 失败 {{ ov.day?.errors ?? 0 }}</span>
        </div>
        <div class="tile">
          <span class="tile-label">中心密钥 / 套餐</span>
          <strong>{{ ov.keys?.total ?? 0 }} <em>/ {{ ov.plans?.total ?? 0 }}</em></strong>
          <span class="dim small">即将到期套餐 {{ ov.plans?.expiring ?? 0 }} 个</span>
        </div>
      </section>

      <section class="split">
        <div class="surface">
          <div class="surface-head">
            <h3>近 7 天调用量</h3>
            <span class="dim small">柱高 = 调用次数，红色段 = 失败</span>
          </div>
          <BarChart :series="ov.daily || []" :height="150"/>
        </div>
        <div class="surface">
          <div class="surface-head">
            <h3>最慢的模型</h3>
            <span class="dim small">按最近一次探测耗时排序</span>
          </div>
          <ul class="list">
            <li v-for="m in slow" :key="m.id" class="list-row" @click="$emit('open-model', m)">
              <div>
                <strong>{{ m.name }}</strong>
                <span class="dim small">{{ providerName(m.endpoint) }} · {{ m.model }}</span>
              </div>
              <StatusPill :ok="m.lastOk" :latency="m.lastLatencyMs"/>
            </li>
            <li v-if="!slow.length" class="dim small pad">还没有探测数据</li>
          </ul>
        </div>
      </section>

      <section class="split">
        <div class="surface">
          <div class="surface-head">
            <h3>需要关注</h3>
            <span class="dim small">未连通 / 未检测 / 套餐即将到期</span>
          </div>
          <ul class="list">
            <li v-for="m in ov.failingModels || []" :key="'f' + m.id" class="list-row" @click="$emit('open-model', m)">
              <div>
                <strong>{{ m.name }}</strong>
                <span class="dim small">{{ m.error || '连接失败' }}</span>
              </div>
              <span class="pill bad"><i class="dot"></i>未连通</span>
            </li>
            <li v-for="p in ov.expiringPlans || []" :key="'p' + p.id" class="list-row" @click="$emit('go', 'plans')">
              <div>
                <strong>{{ p.name }}</strong>
                <span class="dim small">套餐到期 {{ p.expiresAt }}</span>
              </div>
              <span class="pill warn"><i class="dot"></i>即将到期</span>
            </li>
            <li v-for="m in untested" :key="'u' + m.id" class="list-row" @click="$emit('open-model', m)">
              <div>
                <strong>{{ m.name }}</strong>
                <span class="dim small">从未检测过连通性</span>
              </div>
              <span class="pill idle"><i class="dot"></i>未检测</span>
            </li>
            <li v-if="!(ov.failingModels?.length) && !(ov.expiringPlans?.length) && !untested.length" class="dim small pad">
              一切正常，没有需要处理的项
            </li>
          </ul>
        </div>
        <div class="surface">
          <div class="surface-head">
            <h3>调用最多的模型 / 密钥</h3>
            <span class="dim small">近 7 天</span>
          </div>
          <div class="two-col">
            <ul class="list compact">
              <li v-for="m in ov.topModels || []" :key="m.name" class="list-row static">
                <span class="truncate">{{ m.name }}</span>
                <span class="dim">{{ m.calls }} 次 · {{ fmt.compact(m.tokens) }}</span>
              </li>
              <li v-if="!(ov.topModels?.length)" class="dim small pad">暂无</li>
            </ul>
            <ul class="list compact">
              <li v-for="k in ov.topKeys || []" :key="k.name" class="list-row static">
                <span class="truncate">{{ k.name }}</span>
                <span class="dim">{{ k.calls }} 次</span>
              </li>
              <li v-if="!(ov.topKeys?.length)" class="dim small pad">暂无</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  `,
})
