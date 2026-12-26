// 接入指南：可直接复制的调用示例，Base URL 取当前站点。
import { defineComponent, computed } from '/vendor/vue.esm-browser.prod.js'
import { state } from '../core.js'
import { Icon, CopyField } from '../ui.js'

export const DocsView = defineComponent({
  name: 'DocsView',
  components: { Icon, CopyField },
  setup() {
    const base = computed(() => `${location.origin}/v1`)
    const sampleModel = computed(() => state.models.find(m => m.enabled)?.model || '你的模型名')
    const sampleKey = computed(() => state.keys[0]?.prefix ? `${state.keys[0].prefix}…` : 'ak_你的中心密钥')
    const curl = computed(() => `curl ${base.value}/chat/completions \\
  -H "Authorization: Bearer ${sampleKey.value}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${sampleModel.value}",
    "messages": [{"role": "user", "content": "你好"}],
    "stream": false
  }'`)
    const stream = computed(() => `curl -N ${base.value}/chat/completions \\
  -H "Authorization: Bearer ${sampleKey.value}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${sampleModel.value}",
    "messages": [{"role": "user", "content": "讲个笑话"}],
    "stream": true
  }'`)
    const python = computed(() => `from openai import OpenAI

client = OpenAI(
    base_url="${base.value}",
    api_key="${sampleKey.value}",
)

resp = client.chat.completions.create(
    model="${sampleModel.value}",
    messages=[{"role": "user", "content": "你好"}],
)
print(resp.choices[0].message.content)`)
    const node = computed(() => `import OpenAI from 'openai'

const client = new OpenAI({
  baseURL: '${base.value}',
  apiKey: '${sampleKey.value}',
})

const resp = await client.chat.completions.create({
  model: '${sampleModel.value}',
  messages: [{ role: 'user', content: '你好' }],
})
console.log(resp.choices[0].message.content)`)
    const zen = computed(() => `接口地址: ${base.value}
API Key:   ${sampleKey.value}
模型:      从「访问密钥」允许的模型里选，如 ${sampleModel.value}`)
    return { base, sampleModel, sampleKey, curl, stream, python, node, zen }
  },
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h2>接入指南</h2>
          <p class="dim">任何支持 OpenAI 兼容接口的应用，只要一个 Base URL + 一把中心密钥</p>
        </div>
      </header>

      <section class="surface pad">
        <div class="surface-head"><h3>核心参数</h3></div>
        <div class="docs-kv">
          <CopyField label="Base URL" :value="base"/>
          <CopyField label="示例模型" :value="sampleModel"/>
          <CopyField label="密钥（示例）" :value="sampleKey"/>
        </div>
      </section>

      <section class="docs-grid">
        <div class="surface pad">
          <div class="surface-head"><h3>curl（非流式）</h3></div>
          <pre class="code"><code>{{ curl }}</code></pre>
        </div>
        <div class="surface pad">
          <div class="surface-head"><h3>curl（流式 SSE）</h3></div>
          <pre class="code"><code>{{ stream }}</code></pre>
        </div>
        <div class="surface pad">
          <div class="surface-head"><h3>Python（openai SDK）</h3></div>
          <pre class="code"><code>{{ python }}</code></pre>
        </div>
        <div class="surface pad">
          <div class="surface-head"><h3>Node.js（openai SDK）</h3></div>
          <pre class="code"><code>{{ node }}</code></pre>
        </div>
        <div class="surface pad">
          <div class="surface-head"><h3>在 zen-gitsync 里使用</h3></div>
          <p class="dim small">设置 → AI 模型配置 → 添加模型：</p>
          <pre class="code"><code>{{ zen }}</code></pre>
          <p class="dim small">这台设备就不用再保存任何供应商真实 Key 了。</p>
        </div>
        <div class="surface pad">
          <div class="surface-head"><h3>接口一览</h3></div>
          <table class="inner">
            <thead><tr><th>方法</th><th>路径</th><th>权限</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>GET</td><td><code>/v1/models</code></td><td>models:read</td><td>可用模型列表（OpenAI 兼容）</td></tr>
              <tr><td>GET</td><td><code>/v1/sync/models</code></td><td>models:read</td><td>拉取模型完整配置（给 g ai 同步用）</td></tr>
              <tr><td>GET</td><td><code>/v1/providers</code></td><td>models:read</td><td>供应商与模型分组</td></tr>
              <tr><td>GET</td><td><code>/v1/models/{id}</code></td><td>models:read</td><td>单个模型详情</td></tr>
              <tr><td>GET</td><td><code>/v1/usage</code></td><td>models:read</td><td>该密钥的调用统计</td></tr>
              <tr><td>POST</td><td><code>/v1/chat/completions</code></td><td>chat:invoke</td><td>调用模型（支持流式）</td></tr>
              <tr><td>GET</td><td><code>/health</code></td><td>公开</td><td>健康检查</td></tr>
            </tbody>
          </table>
          <p class="dim small">鉴权：<code>Authorization: Bearer ak_...</code> 或 <code>x-api-key</code>。每把密钥默认 120 次/分钟限流，响应头里带 X-RateLimit-*。</p>
        </div>
      </section>
    </div>
  `,
})
