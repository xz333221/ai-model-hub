// 把 ai-model-form 的浏览器 ESM 产物和 Vue 3 运行时复制到 public/vendor，
// 并注入 importmap 所需的裸模块映射（vue → /vendor/vue.esm-browser.prod.js）。
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const vendor = resolve(root, 'public/vendor')
mkdirSync(vendor, { recursive: true })

const formSrc = resolve(root, 'node_modules/ai-model-form/dist/ai-model-form.mjs')
const formDst = resolve(vendor, 'ai-model-form.mjs')
copyFileSync(formSrc, formDst)
copyFileSync(resolve(root, 'node_modules/ai-model-form/dist/ai-model-form.css'), resolve(vendor, 'ai-model-form.css'))

// Vue 3 ESM 浏览器构建（从 zen-gitsync 的 client node_modules 或本仓库依赖找）
const candidates = [
  resolve(root, 'node_modules/vue/dist/vue.esm-browser.prod.js'),
  resolve(root, '../zen-gitsync/src/ui/client/node_modules/vue/dist/vue.esm-browser.prod.js'),
]
let vueSrc = candidates.find(p => {
  try { return readFileSync(p).length > 0 } catch { return false }
})
if (!vueSrc) {
  // 从 vue/dist/vue.runtime.esm-bundler.js 不可直接用于浏览器；退而求其次用 CDN 的本地缓存
  console.warn('vue.esm-browser.prod.js not found locally; will use CDN in importmap')
} else {
  copyFileSync(vueSrc, resolve(vendor, 'vue.esm-browser.prod.js'))
  console.log(`copied ${vueSrc} -> ${vendor}/vue.esm-browser.prod.js`)
}
console.log(`copied ${formSrc} -> ${formDst}`)
