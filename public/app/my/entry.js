// /my 的打包入口（esbuild → public/app/my/my-bundle.js + my-bundle.css）：
// 原生 ESM 页面没法直接裸 import npm 包，这里把本页用到的模块（含 zen-ai-chat-ui）
// 连同 Vue 一起打成一个 bundle；管理端仍走 /vendor 的 Vue，两边互不干扰。
import { createApp } from 'vue'
import 'zen-ai-chat-ui/style.css'
import { MyApp } from './MyApp.js'

export function mountMyApp(el) {
  if (!el) return
  createApp(MyApp).mount(el)
}
