// /my 的代码高亮只用到 zen-ai-chat-ui 预加载的那 20 个语言 + github-light/dark 两个主题。
// 这里用 shiki/core 自建一个同名 createHighlighter 替代「shiki」默认入口
// —— 默认入口（以及 bundle/web）会把几十上百个语言全打进 bundle，多出好几 MB。
import { createHighlighterCore } from 'shiki/core'
import { createOnigurumaEngine } from 'shiki/engine/oniguruma'
import getWasm from 'shiki/wasm'

import themeLight from 'shiki/themes/github-light.mjs'
import themeDark from 'shiki/themes/github-dark.mjs'

import javascript from 'shiki/langs/javascript.mjs'
import typescript from 'shiki/langs/typescript.mjs'
import python from 'shiki/langs/python.mjs'
import bash from 'shiki/langs/bash.mjs'
import shell from 'shiki/langs/shell.mjs'
import json from 'shiki/langs/json.mjs'
import html from 'shiki/langs/html.mjs'
import css from 'shiki/langs/css.mjs'
import vue from 'shiki/langs/vue.mjs'
import markdown from 'shiki/langs/markdown.mjs'
import sql from 'shiki/langs/sql.mjs'
import go from 'shiki/langs/go.mjs'
import rust from 'shiki/langs/rust.mjs'
import java from 'shiki/langs/java.mjs'
import cpp from 'shiki/langs/cpp.mjs'
import c from 'shiki/langs/c.mjs'
import yaml from 'shiki/langs/yaml.mjs'
import jsx from 'shiki/langs/jsx.mjs'
import tsx from 'shiki/langs/tsx.mjs'
import xml from 'shiki/langs/xml.mjs'

const LANGS = [
  javascript, typescript, python, bash, shell, json, html, css, vue, markdown,
  sql, go, rust, java, cpp, c, yaml, jsx, tsx, xml,
].flat()

/** 与 shiki 的 createHighlighter 同签名（只用到 codeToHtml）：忽略传进来的 langs/themes 名单 */
export async function createHighlighter() {
  return createHighlighterCore({
    themes: [themeLight, themeDark],
    langs: LANGS,
    engine: createOnigurumaEngine(getWasm),
  })
}
