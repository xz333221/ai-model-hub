// 把 ai-model-form 的浏览器 ESM 产物与 Vue 3 运行时复制到 public/vendor，
// 并把产物里的裸模块导入（from "vue"）改写成绝对路径 —— 这样前端不需要 importmap，
// 也就不会被严格的 CSP（script-src 'self'）拦掉。
//
// 另外把 /my 页面打成一个 bundle（public/app/my/my-bundle.js + my-bundle.css）：
// 那个页面用到了 npm 上的 zen-ai-chat-ui 组件库，原生 ESM 没法裸 import 它。
import { build } from 'esbuild'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const vendor = resolve(root, 'public/vendor')
mkdirSync(vendor, { recursive: true })

const VUE_URL = '/vendor/vue.esm-browser.prod.js'

const vueSrc = resolve(root, 'node_modules/vue/dist/vue.esm-browser.prod.js')
copyFileSync(vueSrc, resolve(vendor, 'vue.esm-browser.prod.js'))

const formSrc = resolve(root, 'node_modules/ai-model-form/dist/ai-model-form.mjs')
const formDst = resolve(vendor, 'ai-model-form.mjs')
let code = readFileSync(formSrc, 'utf8')
code = code.replace(/from\s+["']vue["']/g, `from "${VUE_URL}"`)
writeFileSync(formDst, code)

copyFileSync(resolve(root, 'node_modules/ai-model-form/dist/ai-model-form.css'), resolve(vendor, 'ai-model-form.css'))

console.log(`vendor ready: ${vendor}`)

// ── /my 打包 ──
// zen-ai-chat-ui 等 npm 包（Vue 组件库 + markdown-it / shiki）只有走打包才能在
// 原生 ESM 的 /my 页面里用：这里把 public/app/my/entry.js 连同 vue 打成一个
// my-bundle.js（CSS 由 esbuild 抽成同名 my-bundle.css）。
const vueEsm = resolve(root, 'node_modules/vue/dist/vue.esm-browser.prod.js')
await build({
  entryPoints: [resolve(root, 'public/app/my/entry.js')],
  outfile: resolve(root, 'public/app/my/my-bundle.js'),
  bundle: true,
  format: 'esm',
  minify: true,
  target: ['chrome100', 'safari15', 'firefox100'],
  legalComments: 'none',
  alias: { vue: vueEsm },
  // zen-ai-chat-ui 的欢迎页背景图是 webp：按文件输出到 my-assets/，CSS 里的 url() 会自动改写成相对路径
  loader: { '.webp': 'file', '.png': 'file', '.jpg': 'file', '.jpeg': 'file', '.svg': 'file', '.woff2': 'file', '.woff': 'file' },
  assetNames: 'my-assets/[name]-[hash]',
  plugins: [{
    name: 'vendor-vue-to-npm-vue',
    setup(b) {
      // 和 /my 共用的 core.js / ui.js 里还写着 /vendor/... 的绝对路径，折回同一份 vue
      b.onResolve({ filter: /^\/vendor\/vue\.esm-browser\.prod\.js$/ }, () => ({ path: vueEsm }))
    },
  }, {
    name: 'shiki-lite',
    setup(b) {
      // 不打包 shiki 的全量语言：换成 scripts/shiki-lite.mjs（只含 zen-ai-chat-ui 预加载的 20 个语言 + 两个主题）
      b.onResolve({ filter: /^shiki$/ }, () => ({ path: resolve(root, 'scripts/shiki-lite.mjs') }))
    },
  }, {
    name: 'mermaid-stub',
    setup(b) {
      // 不在 /my 渲染 mermaid 图表（省掉 mermaid 全家桶，几 MB）：动态 import 给空实现，库会降级显示源码
      b.onResolve({ filter: /^mermaid$/ }, () => ({ path: resolve(root, 'scripts/mermaid-stub.mjs') }))
    },
  }],
})
console.log(`my bundle ready: ${resolve(root, 'public/app/my/my-bundle.js')}`)
