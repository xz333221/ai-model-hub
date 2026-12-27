import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import { createApp } from '../server/index.mjs'
import { hashPassword } from '../server/db.mjs'
import {
  anthropicError, anthropicErrorType, createAnthropicStreamTranslator, estimateTokens,
  formatSse, mapStopReason, translateRequest, translateResponse,
} from '../server/anthropic.mjs'

// ───────────── 纯翻译：请求 ─────────────

test('translateRequest：system 字符串/块数组、参数透传与忽略字段', () => {
  const s1 = translateRequest({
    model: 'm', system: '你是助手', max_tokens: 128, temperature: 0.3, top_p: 0.9,
    stop_sequences: ['END', 'STOP'], top_k: 40, thinking: { type: 'enabled', budget_tokens: 1024 },
    metadata: { user_id: 'u1' }, stream: true,
    messages: [{ role: 'user', content: '你好' }],
  }, { model: 'real-model' })
  assert.equal(s1.model, 'real-model')
  assert.equal(s1.messages[0].role, 'system')
  assert.equal(s1.messages[0].content, '你是助手')
  assert.equal(s1.max_tokens, 128)
  assert.equal(s1.temperature, 0.3)
  assert.equal(s1.top_p, 0.9)
  assert.deepEqual(s1.stop, ['END', 'STOP'])
  assert.equal(s1.stream, true)
  assert.deepEqual(s1.stream_options, { include_usage: true })
  assert.equal(s1.top_k, undefined)
  assert.equal(s1.thinking, undefined)
  assert.equal(s1.metadata, undefined)
  assert.equal(s1.messages[1].content, '你好')

  const s2 = translateRequest({
    system: [
      { type: 'text', text: '规则一', cache_control: { type: 'ephemeral' } },
      { type: 'text', text: '规则二' },
    ],
    messages: [],
  })
  assert.equal(s2.messages[0].role, 'system')
  assert.equal(s2.messages[0].content, '规则一\n规则二')
  assert.equal(s2.stream, undefined)
  assert.equal(s2.stream_options, undefined)
})

test('translateRequest：tool_use / tool_result 往返、错误前缀与 thinking → reasoning_content', () => {
  const out = translateRequest({
    model: 'm',
    messages: [
      { role: 'user', content: '读一下 a.txt' },
      {
        role: 'assistant',
        content: [
          { type: 'thinking', thinking: '内部思考', signature: 'x' },
          { type: 'text', text: '我来读' },
          { type: 'tool_use', id: 'toolu_1', name: 'read_file', input: { path: 'a.txt' } },
        ],
      },
      {
        role: 'user',
        content: [
          { type: 'tool_result', tool_use_id: 'toolu_1', content: '文件内容' },
          { type: 'tool_result', tool_use_id: 'toolu_2', is_error: true, content: [{ type: 'text', text: '不存在' }] },
          { type: 'text', text: '继续' },
        ],
      },
      {
        role: 'assistant',
        content: [
          { type: 'redacted_thinking', data: 'xyz' },
          { type: 'text', text: '好的' },
        ],
      },
    ],
  })
  // assistant：text 与 tool_calls 合并为一条
  const assistant = out.messages[1]
  assert.equal(assistant.role, 'assistant')
  assert.equal(assistant.content, '我来读')
  assert.equal(assistant.reasoning_content, '内部思考')
  assert.equal(assistant.tool_calls.length, 1)
  assert.equal(assistant.tool_calls[0].id, 'toolu_1')
  assert.equal(assistant.tool_calls[0].type, 'function')
  assert.equal(assistant.tool_calls[0].function.name, 'read_file')
  assert.deepEqual(JSON.parse(assistant.tool_calls[0].function.arguments), { path: 'a.txt' })
  // tool_result 展开成 role:tool，排在后续 user 文本之前
  assert.deepEqual(out.messages[2], { role: 'tool', tool_call_id: 'toolu_1', content: '文件内容' })
  assert.deepEqual(out.messages[3], { role: 'tool', tool_call_id: 'toolu_2', content: 'Error: 不存在' })
  assert.deepEqual(out.messages[4], { role: 'user', content: '继续' })
  // redacted_thinking 聚合为 reasoning_content 占位符
  assert.deepEqual(out.messages[5], { role: 'assistant', content: '好的', reasoning_content: '[redacted thinking]' })
  assert.ok(!JSON.stringify(out).includes('xyz'))
})

test('translateRequest：tool_result 中的图片抽成后续 user 消息，工具消息只留文本', () => {
  const out = translateRequest({
    model: 'm',
    messages: [
      { role: 'user', content: '看下截图' },
      {
        role: 'assistant',
        content: [
          { type: 'tool_use', id: 'toolu_read', name: 'Read', input: { path: 'shot.png' } },
          { type: 'tool_use', id: 'toolu_ls', name: 'ls', input: {} },
        ],
      },
      {
        role: 'user',
        content: [
          {
            type: 'tool_result',
            tool_use_id: 'toolu_read',
            content: [
              { type: 'text', text: '截图内容' },
              { type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AAAA' } },
              { type: 'image', source: { type: 'url', url: 'https://example.com/shot.png' } },
            ],
          },
          { type: 'tool_result', tool_use_id: 'toolu_ls', content: 'a.txt\nb.txt' },
          { type: 'text', text: '继续分析' },
        ],
      },
    ],
  })
  // 并行 tool_result 相邻输出，role:tool 只保留文本
  assert.deepEqual(out.messages[2], { role: 'tool', tool_call_id: 'toolu_read', content: '截图内容' })
  assert.deepEqual(out.messages[3], { role: 'tool', tool_call_id: 'toolu_ls', content: 'a.txt\nb.txt' })
  // 图片紧跟 tool 消息，合成一条 user 消息，排在本轮普通文本之前
  assert.deepEqual(out.messages[4], {
    role: 'user',
    content: [
      { type: 'image_url', image_url: { url: 'data:image/png;base64,AAAA' } },
      { type: 'image_url', image_url: { url: 'https://example.com/shot.png' } },
    ],
  })
  assert.deepEqual(out.messages[5], { role: 'user', content: '继续分析' })
  assert.ok(!JSON.stringify(out.messages.slice(2)).includes('[image]'))
})

test('translateRequest：assistant 带 thinking + tool_calls 时写 reasoning_content', () => {
  const out = translateRequest({
    messages: [
      { role: 'user', content: '读文件' },
      {
        role: 'assistant',
        content: [
          { type: 'thinking', thinking: '先读文件' },
          { type: 'thinking', thinking: '再分析' },
          { type: 'tool_use', id: 'toolu_1', name: 'read_file', input: {} },
        ],
      },
    ],
  })
  const msg = out.messages[1]
  assert.equal(msg.content, null)
  assert.equal(msg.reasoning_content, '先读文件\n再分析')
  assert.equal(msg.tool_calls.length, 1)
})

test('translateRequest：图片 base64 / url、纯字符串透传与 tools/tool_choice', () => {
  const out = translateRequest({
    messages: [
      { role: 'user', content: '纯字符串' },
      {
        role: 'user',
        content: [
          { type: 'text', text: '看图' },
          { type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AAAA' } },
          { type: 'image', source: { type: 'url', url: 'https://example.com/a.jpg' } },
        ],
      },
      { role: 'assistant', content: '收到' },
    ],
    tools: [
      { name: 'get_weather', description: '查天气', input_schema: { type: 'object', properties: { city: { type: 'string' } } } },
    ],
    tool_choice: { type: 'tool', name: 'get_weather' },
  })
  assert.equal(out.messages[0].content, '纯字符串')
  const parts = out.messages[1].content
  assert.ok(Array.isArray(parts))
  assert.deepEqual(parts[0], { type: 'text', text: '看图' })
  assert.deepEqual(parts[1], { type: 'image_url', image_url: { url: 'data:image/png;base64,AAAA' } })
  assert.deepEqual(parts[2], { type: 'image_url', image_url: { url: 'https://example.com/a.jpg' } })
  assert.equal(out.messages[2].content, '收到')
  assert.deepEqual(out.tools, [{
    type: 'function',
    function: {
      name: 'get_weather',
      description: '查天气',
      parameters: { type: 'object', properties: { city: { type: 'string' } } },
    },
  }])
  assert.deepEqual(out.tool_choice, { type: 'function', function: { name: 'get_weather' } })

  const tc = (choice) => translateRequest({ messages: [], tools: [{ name: 'x', input_schema: {} }], tool_choice: choice }).tool_choice
  assert.equal(tc({ type: 'auto' }), 'auto')
  assert.equal(tc({ type: 'any' }), 'required')
  assert.equal(tc({ type: 'none' }), 'none')
})

// ───────────── 纯翻译：响应 ─────────────

test('translateResponse：文本 + tool_calls、stop_reason 映射与 usage', () => {
  const res = translateResponse({
    id: 'chatcmpl-1', model: 'up-model',
    choices: [{
      finish_reason: 'tool_calls',
      message: {
        role: 'assistant', content: '先查一下',
        tool_calls: [
          { id: 'call_1', type: 'function', function: { name: 'get_weather', arguments: '{"city":"上海"}' } },
          { id: 'call_2', type: 'function', function: { name: 'noop', arguments: '{broken' } },
        ],
      },
    }],
    usage: { prompt_tokens: 10, completion_tokens: 4, prompt_tokens_details: { cached_tokens: 3 } },
  }, { model: 'demo-model' })
  assert.equal(res.type, 'message')
  assert.equal(res.role, 'assistant')
  assert.ok(res.id.startsWith('msg_'))
  assert.equal(res.model, 'demo-model')
  assert.equal(res.stop_reason, 'tool_use')
  assert.equal(res.stop_sequence, null)
  assert.deepEqual(res.content[0], { type: 'text', text: '先查一下' })
  assert.deepEqual(res.content[1], { type: 'tool_use', id: 'call_1', name: 'get_weather', input: { city: '上海' } })
  assert.deepEqual(res.content[2], { type: 'tool_use', id: 'call_2', name: 'noop', input: {} })
  // Anthropic 口径：input_tokens 不含缓存命中部分
  assert.deepEqual(res.usage, { input_tokens: 7, output_tokens: 4, cache_read_input_tokens: 3 })

  // 流式与非流式共用 translateUsage
  const tr = createAnthropicStreamTranslator({ model: 'demo-model' })
  tr.start()
  tr.push({ choices: [{ delta: { content: 'hi' } }] })
  tr.push({ choices: [], usage: { prompt_tokens: 10, completion_tokens: 4, prompt_tokens_details: { cached_tokens: 3 } } })
  const finishEvents = tr.finish()
  const delta = finishEvents.find(e => e.type === 'message_delta')
  assert.deepEqual(delta.data.usage, { input_tokens: 7, output_tokens: 4, cache_read_input_tokens: 3 })

  // cached 超过 prompt 时 input_tokens 不为负
  const zero = translateResponse({
    choices: [{ message: { content: 'x' }, finish_reason: 'stop' }],
    usage: { prompt_tokens: 2, completion_tokens: 1, prompt_tokens_details: { cached_tokens: 5 } },
  })
  assert.equal(zero.usage.input_tokens, 0)
  assert.equal(zero.usage.cache_read_input_tokens, 5)

  assert.equal(mapStopReason('stop'), 'end_turn')
  assert.equal(mapStopReason('length'), 'max_tokens')
  assert.equal(mapStopReason('function_call'), 'tool_use')
  assert.equal(mapStopReason('content_filter'), 'end_turn')
})

test('translateResponse：reasoning_content 转成最前的 thinking 块，再跟 text / tool_use', () => {
  const res = translateResponse({
    model: 'up-model',
    choices: [{
      finish_reason: 'stop',
      message: { role: 'assistant', reasoning_content: '先想一下', content: '答案是 391' },
    }],
  })
  assert.deepEqual(res.content, [
    { type: 'thinking', thinking: '先想一下' },
    { type: 'text', text: '答案是 391' },
  ])

  const onlyThinking = translateResponse({
    choices: [{ finish_reason: 'stop', message: { role: 'assistant', reasoning_content: '只有思考' } }],
  })
  assert.deepEqual(onlyThinking.content, [{ type: 'thinking', thinking: '只有思考' }])

  // reasoning_content 为空串时不多出 thinking 块
  const noThinking = translateResponse({
    choices: [{ finish_reason: 'stop', message: { role: 'assistant', reasoning_content: '', content: '好' } }],
  })
  assert.deepEqual(noThinking.content, [{ type: 'text', text: '好' }])
})

test('流式翻译：thinking + 文本 + 工具调用，块序号连续不冲突', () => {
  const tr = createAnthropicStreamTranslator({ model: 'demo-model', id: 'msg_fixed' })
  const evs = []
  evs.push(...tr.start())
  evs.push(...tr.push({ choices: [{ delta: { role: 'assistant', reasoning_content: '想一想' } }] }))
  evs.push(...tr.push({ choices: [{ delta: { reasoning_content: '再想想' } }] }))
  evs.push(...tr.push({ choices: [{ delta: { content: 'he' } }] }))
  evs.push(...tr.push({ choices: [{ delta: { content: 'llo' } }] }))
  evs.push(...tr.push({
    choices: [{ delta: { tool_calls: [{ index: 0, id: 'call_1', type: 'function', function: { name: 'read_file', arguments: '{' } }] } }],
  }))
  evs.push(...tr.push({ choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: '"p":1}' } }] } }] }))
  evs.push(...tr.push({ choices: [{ delta: { tool_calls: [{ index: 1, id: 'call_2', function: { name: 'ls', arguments: '{}' } }] } }] }))
  evs.push(...tr.push({ choices: [{ delta: {}, finish_reason: 'tool_calls' }] }))
  evs.push(...tr.push({ choices: [], usage: { prompt_tokens: 9, completion_tokens: 6 } }))
  evs.push(...tr.finish())
  evs.push(...tr.finish()) // 幂等

  assert.deepEqual(evs.map(e => e.type), [
    'message_start',
    'content_block_start', 'content_block_delta', 'content_block_delta', 'content_block_stop',
    'content_block_start', 'content_block_delta', 'content_block_delta',
    'content_block_start', 'content_block_delta', 'content_block_delta',
    'content_block_start', 'content_block_delta',
    'content_block_stop', 'content_block_stop', 'content_block_stop',
    'message_delta', 'message_stop',
  ])
  assert.equal(evs[0].data.message.id, 'msg_fixed')
  // thinking 块在最前，序号 0
  assert.deepEqual(evs[1].data, { type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '' } })
  assert.deepEqual(evs[2].data, { type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: '想一想' } })
  assert.deepEqual(evs[3].data, { type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: '再想想' } })
  assert.deepEqual(evs[4].data, { type: 'content_block_stop', index: 0 })
  // text 块顺延为 1
  assert.deepEqual(evs[5].data, { type: 'content_block_start', index: 1, content_block: { type: 'text', text: '' } })
  assert.deepEqual(evs[6].data.delta, { type: 'text_delta', text: 'he' })
  assert.equal(evs[7].data.index, 1)
  // tool_use 块顺延为 2、3
  assert.deepEqual(evs[8].data, { type: 'content_block_start', index: 2, content_block: { type: 'tool_use', id: 'call_1', name: 'read_file', input: {} } })
  assert.equal(evs[9].data.delta.type, 'input_json_delta')
  assert.equal(evs[9].data.delta.partial_json, '{')
  assert.equal(evs[10].data.index, 2)
  assert.equal(evs[10].data.delta.partial_json, '"p":1}')
  assert.equal(evs[11].data.index, 3)
  assert.equal(evs[11].data.content_block.id, 'call_2')
  assert.equal(evs[12].data.index, 3)
  assert.deepEqual(evs[13].data, { type: 'content_block_stop', index: 1 })
  assert.deepEqual(evs[14].data, { type: 'content_block_stop', index: 2 })
  assert.deepEqual(evs[15].data, { type: 'content_block_stop', index: 3 })
  assert.equal(evs[16].data.delta.stop_reason, 'tool_use')
  assert.deepEqual(evs[16].data.usage, { input_tokens: 9, output_tokens: 6 })
  assert.deepEqual(evs[17].data, { type: 'message_stop' })
  // SSE 帧格式
  assert.match(formatSse('message_stop', evs[17].data), /^event: message_stop\ndata: \{"type":"message_stop"\}\n\n$/)
})

test('流式翻译：没有 reasoning_content 时行为与旧版一致', () => {
  const tr = createAnthropicStreamTranslator({ model: 'demo-model', id: 'msg_fixed' })
  const evs = []
  evs.push(...tr.start())
  evs.push(...tr.push({ choices: [{ delta: { content: 'hi' } }] }))
  evs.push(...tr.finish())
  assert.deepEqual(evs.map(e => e.type), [
    'message_start', 'content_block_start', 'content_block_delta',
    'content_block_stop', 'message_delta', 'message_stop',
  ])
  assert.deepEqual(evs[1].data, { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } })
  assert.ok(!evs.some(e => e.data?.content_block?.type === 'thinking'))
})

test('错误映射与 token 估算', () => {
  assert.equal(anthropicErrorType(401), 'authentication_error')
  assert.equal(anthropicErrorType(403), 'permission_error')
  assert.equal(anthropicErrorType(404), 'not_found_error')
  assert.equal(anthropicErrorType(429), 'rate_limit_error')
  assert.equal(anthropicErrorType(500), 'api_error')
  assert.deepEqual(anthropicError(429, '慢点'), { type: 'error', error: { type: 'rate_limit_error', message: '慢点' } })

  const tr = createAnthropicStreamTranslator({ model: 'm' })
  tr.start()
  const failed = tr.fail(502, '断了')
  assert.equal(failed.length, 1)
  assert.equal(failed[0].type, 'error')
  assert.deepEqual(failed[0].data, { type: 'error', error: { type: 'api_error', message: '断了' } })

  assert.equal(estimateTokens({ messages: [] }), 1)
  const n = estimateTokens({ system: 'abcd', messages: [{ role: 'user', content: 'efgh' }] })
  assert.equal(n, Math.ceil(('abcd\nefgh').length / 4))
})

// ───────────── 路由集成测试 ─────────────

async function startHub() {
  const { app, db, store } = createApp({
    dbPath: ':memory:',
    adminPasswordHash: hashPassword('test-password'),
    zenConfigPath: 'C:/nonexistent/zen-config.json',
  })
  const server = app.listen(0)
  await once(server, 'listening')
  return { base: `http://127.0.0.1:${server.address().port}`, db, store, server }
}

async function startUpstream() {
  const seen = []
  const server = http.createServer((req, res) => {
    let raw = ''
    req.on('data', c => { raw += c })
    req.on('end', () => {
      const body = JSON.parse(raw || '{}')
      seen.push({ auth: req.headers.authorization, body })
      const lastText = JSON.stringify(body.messages || [])
      if (lastText.includes('trigger-error')) {
        res.writeHead(429, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: { message: '上游限流了' } }))
        return
      }
      if (body.stream) {
        const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`)
        res.writeHead(200, { 'Content-Type': 'text/event-stream' })
        send({ choices: [{ delta: { role: 'assistant', reasoning_content: '先思考' } }] })
        send({ choices: [{ delta: { content: 'hel' } }] })
        send({ choices: [{ delta: { content: 'lo' } }] })
        send({ choices: [{ delta: { tool_calls: [{ index: 0, id: 'call_1', type: 'function', function: { name: 'read_file', arguments: '{"pa' } }] } }] })
        send({ choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: 'th":"a.txt"}' } }] } }] })
        send({ choices: [{ delta: {}, finish_reason: 'tool_calls' }] })
        send({ choices: [], usage: { prompt_tokens: 12, completion_tokens: 5 } })
        res.end('data: [DONE]\n\n')
        return
      }
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({
        id: 'chatcmpl-1', object: 'chat.completion', model: body.model,
        choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: '好' } }],
        usage: { prompt_tokens: 10, completion_tokens: 3, prompt_tokens_details: { cached_tokens: 2 } },
      }))
    })
  })
  server.listen(0)
  await once(server, 'listening')
  return { server, port: server.address().port, seen }
}

function parseSse(text) {
  return text.split('\n\n').filter(Boolean).map(frame => {
    const ev = /^event: (.+)$/m.exec(frame)?.[1]
    const dataLine = /^data: (.+)$/m.exec(frame)?.[1]
    return { event: ev, data: dataLine ? JSON.parse(dataLine) : null }
  })
}

test('/v1/messages：非流式、流式、claude 兜底、count_tokens、错误形状', async () => {
  const upstream = await startUpstream()
  const { base, db, server } = await startHub()
  try {
    const login = await (await fetch(`${base}/api/admin/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test-password' }),
    })).json()
    const admin = { 'Content-Type': 'application/json', 'x-admin-token': login.token }

    const endpoint = `http://127.0.0.1:${upstream.port}/v1`
    const created = await (await fetch(`${base}/api/models`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({ name: 'Demo', endpoint, model: 'demo-model', apiKey: 'sk-upstream-secret', isDefault: true }),
    })).json()
    const keyRes = await (await fetch(`${base}/api/keys`, {
      method: 'POST', headers: admin,
      body: JSON.stringify({ name: 'claude-code', allowModels: created.model.id, scopes: ['models:read', 'chat:invoke'] }),
    })).json()
    const authHeaders = { Authorization: `Bearer ${keyRes.key}`, 'Content-Type': 'application/json', 'anthropic-version': '2023-06-01' }

    // 1) 非流式（带 ?beta=true 查询串），x-api-key 也可鉴权
    const r1 = await fetch(`${base}/v1/messages?beta=true`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({
        model: 'demo-model', max_tokens: 64,
        system: [{ type: 'text', text: '系统提示', cache_control: { type: 'ephemeral' } }],
        messages: [{ role: 'user', content: '回复一个字：好' }],
        thinking: { type: 'enabled', budget_tokens: 1000 },
      }),
    })
    assert.equal(r1.status, 200)
    const msg = await r1.json()
    assert.equal(msg.type, 'message')
    assert.equal(msg.role, 'assistant')
    assert.equal(msg.stop_reason, 'end_turn')
    assert.deepEqual(msg.content, [{ type: 'text', text: '好' }])
    assert.equal(msg.usage.input_tokens, 8)
    assert.equal(msg.usage.output_tokens, 3)
    assert.equal(msg.usage.cache_read_input_tokens, 2)
    const seen1 = upstream.seen.at(-1)
    assert.equal(seen1.auth, 'Bearer sk-upstream-secret')
    assert.equal(seen1.body.model, 'demo-model')
    assert.equal(seen1.body.max_tokens, 64)
    assert.equal(seen1.body.messages[0].role, 'system')
    assert.equal(seen1.body.messages[0].content, '系统提示')
    assert.equal(seen1.body.messages[1].content, '回复一个字：好')
    assert.equal(seen1.body.stream, undefined)
    assert.equal(seen1.body.thinking, undefined)

    // 2) 流式：SSE 事件序列 + tool_use input_json_delta
    const streamRes = await fetch(`${base}/v1/messages?beta=true`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({
        model: 'demo-model', max_tokens: 64, stream: true,
        messages: [{ role: 'user', content: 'hi' }],
        tools: [{ name: 'read_file', description: '读文件', input_schema: { type: 'object', properties: { path: { type: 'string' } } } }],
      }),
    })
    assert.equal(streamRes.status, 200)
    assert.match(streamRes.headers.get('content-type') || '', /text\/event-stream/)
    const events = parseSse(await streamRes.text())
    assert.equal(events[0].event, 'message_start')
    assert.equal(events[0].data.type, 'message_start')
    assert.deepEqual(events[0].data.message.content, [])
    assert.equal(events[0].data.message.model, 'demo-model')
    assert.ok(events.some(e => e.event === 'content_block_delta' && e.data.delta.type === 'text_delta' && e.data.delta.text === 'hel'))
    const thinkingStart = events.find(e => e.event === 'content_block_start' && e.data.content_block.type === 'thinking')
    assert.ok(thinkingStart)
    assert.deepEqual(thinkingStart.data, { type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '' } })
    assert.ok(events.some(e => e.event === 'content_block_delta' && e.data.index === 0 && e.data.delta.type === 'thinking_delta' && e.data.delta.thinking === '先思考'))
    const toolStart = events.find(e => e.event === 'content_block_start' && e.data.content_block.type === 'tool_use')
    assert.ok(toolStart)
    assert.equal(toolStart.data.index, 2)
    assert.equal(toolStart.data.content_block.id, 'call_1')
    assert.equal(toolStart.data.content_block.name, 'read_file')
    const partials = events.filter(e => e.data?.delta?.type === 'input_json_delta').map(e => e.data.delta.partial_json).join('')
    assert.deepEqual(JSON.parse(partials), { path: 'a.txt' })
    const stops = events.filter(e => e.event === 'content_block_stop').map(e => e.data.index)
    assert.deepEqual(stops, [0, 1, 2])
    const deltaEv = events.find(e => e.event === 'message_delta')
    assert.equal(deltaEv.data.delta.stop_reason, 'tool_use')
    assert.equal(deltaEv.data.usage.output_tokens, 5)
    assert.equal(deltaEv.data.usage.input_tokens, 12)
    assert.equal(events.at(-1).event, 'message_stop')
    assert.equal(upstream.seen.at(-1).body.stream_options.include_usage, true)
    assert.equal(upstream.seen.at(-1).body.tools[0].function.name, 'read_file')

    // 3) claude-* 模型兜底到默认启用模型
    const r3 = await fetch(`${base}/v1/messages`, {
      method: 'POST', headers: { ...authHeaders, 'x-api-key': keyRes.key, Authorization: undefined },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001', max_tokens: 32,
        messages: [{ role: 'user', content: 'ping' }],
      }),
    })
    assert.equal(r3.status, 200)
    const msg3 = await r3.json()
    assert.equal(msg3.type, 'message')
    assert.equal(upstream.seen.at(-1).body.model, 'demo-model')

    // 4) count_tokens：不调上游
    const before = upstream.seen.length
    const tokens = await (await fetch(`${base}/v1/messages/count_tokens`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ model: 'demo-model', messages: [{ role: 'user', content: '12345678' }] }),
    })).json()
    assert.equal(typeof tokens.input_tokens, 'number')
    assert.ok(tokens.input_tokens >= 1)
    assert.equal(upstream.seen.length, before)

    // 5) 上游错误映射（429 → rate_limit_error）
    const limited = await fetch(`${base}/v1/messages`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ model: 'demo-model', max_tokens: 16, messages: [{ role: 'user', content: 'trigger-error' }] }),
    })
    assert.equal(limited.status, 429)
    const limitedBody = await limited.json()
    assert.equal(limitedBody.type, 'error')
    assert.equal(limitedBody.error.type, 'rate_limit_error')
    assert.equal(limitedBody.error.message, '上游限流了')

    // 6) 鉴权与 scope 错误也用 Anthropic 形状
    const noAuth = await fetch(`${base}/v1/messages`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'demo-model', messages: [] }),
    })
    assert.equal(noAuth.status, 401)
    const noAuthBody = await noAuth.json()
    assert.equal(noAuthBody.type, 'error')
    assert.equal(noAuthBody.error.type, 'authentication_error')

    const readOnly = await (await fetch(`${base}/api/keys`, {
      method: 'POST', headers: admin, body: JSON.stringify({ name: 'ro', scopes: ['models:read'] }),
    })).json()
    const noScope = await fetch(`${base}/v1/messages`, {
      method: 'POST', headers: { Authorization: `Bearer ${readOnly.key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'demo-model', messages: [] }),
    })
    assert.equal(noScope.status, 403)
    assert.equal((await noScope.json()).error.type, 'permission_error')

    // 7) 非 claude 的未知模型 → 404
    const missing = await fetch(`${base}/v1/messages`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ model: 'no-such-model', messages: [{ role: 'user', content: 'hi' }] }),
    })
    assert.equal(missing.status, 404)
    const missingBody = await missing.json()
    assert.equal(missingBody.type, 'error')
    assert.equal(missingBody.error.type, 'not_found_error')

    db.close()
  } finally {
    server.close(); upstream.server.close()
  }
})
