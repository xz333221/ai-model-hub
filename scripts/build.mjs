// 把 ai-model-form 的浏览器 ESM 产物与 Vue 3 运行时复制到 public/vendor，
// 并把产物里的裸模块导入（from "vue"）改写成绝对路径 —— 这样前端不需要 importmap，
// 也就不会被严格的 CSP（script-src 'self'）拦掉。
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
