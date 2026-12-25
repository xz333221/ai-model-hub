// 通用 UI 组件：图标、模态框、抽屉、确认框、迷你图表、空状态。
import { defineComponent, h, computed } from '/vendor/vue.esm-browser.prod.js'
import { icons, fmt } from './core.js'

export const Icon = defineComponent({
  name: 'Icon',
  props: { name: { type: String, required: true }, size: { type: [Number, String], default: 16 } },
  setup(props) {
    return () => h('svg', {
      class: 'ico', width: props.size, height: props.size, viewBox: '0 0 24 24',
      fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', innerHTML: `<path d="${icons[props.name] || ''}"/>`,
    })
  },
})

export const Modal = defineComponent({
  name: 'Modal',
  props: { title: String, wide: Boolean },
  emits: ['close'],
  template: `
    <div class="overlay" @mousedown.self="$emit('close')">
      <div class="sheet" :class="{ wide }" role="dialog" aria-modal="true">
        <header class="sheet-head">
          <h3>{{ title }}</h3>
          <button class="icon-btn" @click="$emit('close')" aria-label="关闭"><Icon name="x" :size="16"/></button>
        </header>
        <div class="sheet-body"><slot/></div>
        <footer v-if="$slots.footer" class="sheet-foot"><slot name="footer"/></footer>
      </div>
    </div>
  `,
  components: { Icon },
})

export const Drawer = defineComponent({
  name: 'Drawer',
  props: { title: String, subtitle: String },
  emits: ['close'],
  template: `
    <div class="overlay" @mousedown.self="$emit('close')">
      <aside class="drawer" role="dialog" aria-modal="true">
        <header class="drawer-head">
          <div>
            <h3>{{ title }}</h3>
            <p v-if="subtitle" class="dim">{{ subtitle }}</p>
          </div>
          <button class="icon-btn" @click="$emit('close')" aria-label="关闭"><Icon name="x" :size="16"/></button>
        </header>
        <div class="drawer-body"><slot/></div>
      </aside>
    </div>
  `,
  components: { Icon },
})

export const Confirm = defineComponent({
  name: 'Confirm',
  props: { title: { type: String, default: '确认操作' }, message: String, danger: Boolean, confirmText: { type: String, default: '确认' } },
  emits: ['close', 'confirm'],
  template: `
    <Modal :title="title" @close="$emit('close')">
      <p class="confirm-msg">{{ message }}</p>
      <template #footer>
        <button class="hbtn ghost" @click="$emit('close')">取消</button>
        <button class="hbtn" :class="danger ? 'danger' : 'primary'" @click="$emit('confirm')">{{ confirmText }}</button>
      </template>
    </Modal>
  `,
  components: { Modal },
})

export const Empty = defineComponent({
  name: 'Empty',
  props: { icon: { type: String, default: 'cpu' }, title: String, hint: String },
  template: `
    <div class="empty">
      <div class="empty-ico"><Icon :name="icon" :size="26"/></div>
      <h4>{{ title }}</h4>
      <p v-if="hint" class="dim">{{ hint }}</p>
      <slot/>
    </div>
  `,
  components: { Icon },
})

export const StatusPill = defineComponent({
  name: 'StatusPill',
  props: { ok: Boolean, latency: { type: [Number, String], default: null }, testing: Boolean },
  setup(props) {
    const label = computed(() => props.testing ? '检测中' : props.ok ? '已连通' : props.latency == null ? '未检测' : '未连通')
    const cls = computed(() => props.testing ? 'testing' : props.ok ? 'ok' : props.latency == null ? 'idle' : 'bad')
    return { label, cls, fmt }
  },
  template: `
    <span class="pill" :class="cls">
      <i class="dot"></i>{{ label }}
      <b v-if="latency != null && !testing">{{ fmt.latency(latency) }}</b>
    </span>
  `,
})

/** 延迟趋势折线（纯 SVG，无依赖） */
export const Sparkline = defineComponent({
  name: 'Sparkline',
  props: {
    points: { type: Array, default: () => [] },   // [{ ok, latencyMs }]
    width: { type: Number, default: 260 },
    height: { type: Number, default: 64 },
  },
  setup(props) {
    const valid = computed(() => props.points.filter(p => p.latencyMs != null))
    const path = computed(() => {
      const pts = valid.value
      if (pts.length < 2) return ''
      const max = Math.max(...pts.map(p => p.latencyMs), 1)
      const min = Math.min(...pts.map(p => p.latencyMs), 0)
      const span = Math.max(1, max - min)
      const w = props.width, hgt = props.height - 12
      return pts.map((p, i) => {
        const x = (i / (pts.length - 1)) * w
        const y = 8 + hgt - ((p.latencyMs - min) / span) * hgt
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
      }).join(' ')
    })
    const area = computed(() => {
      if (!path.value) return ''
      return `${path.value} L${props.width},${props.height} L0,${props.height} Z`
    })
    const dots = computed(() => {
      const pts = valid.value
      if (!pts.length) return []
      const max = Math.max(...pts.map(p => p.latencyMs), 1)
      const min = Math.min(...pts.map(p => p.latencyMs), 0)
      const span = Math.max(1, max - min)
      const hgt = props.height - 12
      return pts.map((p, i) => ({
        x: pts.length === 1 ? props.width / 2 : (i / (pts.length - 1)) * props.width,
        y: 8 + hgt - ((p.latencyMs - min) / span) * hgt,
        ok: p.ok,
        label: `${fmt.latency(p.latencyMs)}${p.ok ? '' : '（失败）'}`,
      }))
    })
    const summary = computed(() => {
      const pts = valid.value
      if (!pts.length) return '暂无探测数据'
      const max = Math.max(...pts.map(p => p.latencyMs))
      const avg = pts.reduce((s, p) => s + p.latencyMs, 0) / pts.length
      const fails = props.points.filter(p => !p.ok).length
      return `最近 ${props.points.length} 次：平均 ${fmt.latency(avg)}，最慢 ${fmt.latency(max)}，失败 ${fails} 次`
    })
    return { path, area, dots, summary, fmt }
  },
  template: `
    <div class="spark" :title="summary">
      <svg :viewBox="'0 0 ' + width + ' ' + height" :width="width" :height="height" preserveAspectRatio="none">
        <defs>
          <linearGradient :id="'sg' + width" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path v-if="area" :d="area" :fill="'url(#sg' + width + ')'"/>
        <path v-if="path" :d="path" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
        <circle v-for="(d, i) in dots" :key="i" :cx="d.x" :cy="d.y" r="2.6"
                :fill="d.ok ? 'var(--ok)' : 'var(--bad)'"><title>{{ d.label }}</title></circle>
      </svg>
      <p v-if="!dots.length" class="dim small">暂无探测历史，点「测试」跑一次</p>
      <p v-else-if="!path" class="dim small">只有 1 次探测记录，再测几次就能看到趋势</p>
    </div>
  `,
})

/** 每日调用柱状图 */
export const BarChart = defineComponent({
  name: 'BarChart',
  props: { series: { type: Array, default: () => [] }, height: { type: Number, default: 120 } },
  setup(props) {
    const max = computed(() => Math.max(1, ...props.series.map(s => s.calls)))
    const bars = computed(() => props.series.map(s => ({
      ...s,
      h: Math.max(4, Math.round((s.calls / max.value) * (props.height - 26))),
      label: `${s.date}：${s.calls} 次调用，${fmt.compact(s.tokens)} tokens，失败 ${s.errors}`,
    })))
    return { bars, fmt }
  },
  template: `
    <div class="bars" :style="{ height: height + 'px' }">
      <div v-for="b in bars" :key="b.date" class="bar-col" :title="b.label">
        <div class="bar" :style="{ height: b.h + 'px' }">
          <span v-if="b.errors" class="bar-err" :style="{ height: Math.max(3, Math.round(b.h * b.errors / Math.max(1, b.calls))) + 'px' }"></span>
        </div>
        <span class="bar-label">{{ b.date.slice(5) }}</span>
      </div>
      <div v-if="!bars.length" class="dim small">暂无调用记录</div>
    </div>
  `,
})

export const CopyField = defineComponent({
  name: 'CopyField',
  props: { value: String, label: String },
  emits: ['copied'],
  setup(props, { emit }) {
    async function copy() {
      try {
        await navigator.clipboard.writeText(props.value || '')
        emit('copied')
      } catch { /* 剪贴板不可用时忽略 */ }
    }
    return { copy }
  },
  template: `
    <div class="copyfield">
      <span v-if="label" class="dim small">{{ label }}</span>
      <div class="copy-row">
        <code>{{ value }}</code>
        <button class="icon-btn" @click="copy" title="复制"><Icon name="copy" :size="14"/></button>
      </div>
    </div>
  `,
  components: { Icon },
})
