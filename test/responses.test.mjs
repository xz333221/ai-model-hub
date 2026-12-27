import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import { createApp } from '../server/index.mjs'
import { hashPassword } from '../server/db.mjs'
import {
  createResponsesStreamTranslator,
  estimateTokens,
  responsesError,
  responsesErrorType,
  translateRequest,
  translateResponse,
  translateUsage,
} from '../server/responses.mjs'

// ──────────── 纯翻译：请求 ────────────

test('translateRequest：instructions/developer → system，user 文本与图片，工具调用往返', () => {
  const out = translateRequest({
    model: 'requested',
    instructions: '总规则',
    input: [
      {
        type: 'message', role: 'developer',
        content: [{ type: 'input_text', text: '开发者规则' }],
      },
      {
        type: 'message', role: 'user',
        content: [
          { type: 'input_text', text: '看看图' },
          { type: 'input_image', image_url: 'data:image/png;base64,AAAA' },
        ],
      },
      {
        type: 'reasoning', summary: [{ type: 'summary_text', text: '先想一下' }],
      },
      {
        type: 'message', role: 'assistant',
        content: [{ type: 'output_text', text: '我来读文件' }],
      },
      {
        type: 'function_call', call_id: 'call_1', name: 'read_file', arguments: '{"path":"a.txt"}',
      },
      {
        type: 'function_call_output', call_id: 'call_1', output: '文件内容',
      },
      {
        type: 'message', role: 'assistant',
        content: [{ type: 'output_text', text: '读完了' }],
      },
      {
        type: 'message', role: 'user',
        content: [{ type: 'input_text', text: '继续' }],
      },
    ],
    tools: [
      { type: 'function', name: 'read_file', description: '读文件', parameters: { type: 'object', properties: { path: { type: 'string' } } }, strict: false },
      { type: 'web_search' },
      { type: 'namespace', name: 'multi_agent', tools: [{ type: 'function', name: 'spawn' }] },
    ],
    tool_choice: { type: 'function', name: 'read_file' },
    parallel_tool_calls: true,
    max_output_tokens: 256,
    temperature: 0.2,
    top_p: 0.9,
    reasoning: { effort: 'high' },
    store: false,
    include: ['reasoning.encrypted_content'],
    stream: true,
  }, { model: 'real-model' })

  assert.equal(out.model, 'real-model')
  assert.equal(out.stream, true)
  assert.deepEqual(out.stream_options, { include_usage: true })
  assert.equal(out.max_tokens, 256)
  assert.equal(out.temperature, 0.2)
  assert.equal(out.top_p, 0.9)
  assert.equal(out.reasoning, undefined)
  assert.equal(out.store, undefined)
  assert.equal(out.include, undefined)

  assert.equal(out.messages[0].role, 'system')
  assert.equal(out.messages[0].content, '总规则\n\n开发者规则')

  const userImg = out.messages[1]
  assert.equal(userImg.role, 'user')
  assert.deepEqual(userImg.content, [
    { type: 'text', text: '看看图' },
    { type: 'image_url', image_url: { url: 'data:image/png;base64,AAAA' } },
  ])

  const assistantCall = out.messages[2]
  assert.equal(assistantCall.role, 'assistant')
  assert.equal(assistantCall.content, '我来读文件')
  assert.equal(assistantCall.reasoning_content, '先想一下')
  assert.equal(assistantCall.tool_calls[0].id, 'call_1')
  assert.equal(assistantCall.tool_calls[0].function.name, 'read_file')
  assert.equal(assistantCall.tool_calls[0].function.arguments, '{"path":"a.txt"}')

  assert.deepEqual(out.messages[3], { role: 'tool', tool_call_id: 'call_1', content: '文件内容' })
  assert.deepEqual(out.messages[4], { role: 'assistant', content: '读完了' })
  assert.deepEqual(out.messages[5], { role: 'user', content: '继续' })

  // 只保留顶层 function 工具（web_search / namespace 上游不支持）
  assert.equal(out.tools.length, 1)
  assert.equal(out.tools[0].type, 'function')
  assert.equal(out.tools[0].function.name, 'read_file')
  assert.equal(out.tools[0].function.description, '读文件')
  assert.deepEqual(out.tools[0].function.parameters, { type: 'object', properties: { path: { type: 'string' } } })
  assert.deepEqual(out.tool_choice, { type: 'function', function: { name: 'read_file' } })
  assert.equal(out.parallel_tool_calls, true)
})

test('translateRequest：只有字符串 input / 无 tools 时不带工具参数', () => {
  const out = translateRequest({ model: 'm', input: '你好' })
  assert.deepEqual(out.messages, [{ role: 'user', content: '你好' }])
  assert.equal(out.tools, undefined)
  assert.equal(out.tool_choice, undefined)
  assert.equal(out.stream, false)
  assert.equal(out.stream_options, undefined)
})

// ──────────── 纯翻译：响应 ────────────

test('translateResponse：文本 + tool_calls + usage', () => {
  const res = translateResponse({
    model: 'up-model',
    choices: [{
      finish_reason: 'tool_calls',
      message: {
        role: 'assistant', content: '先读文件',
        tool_calls: [{ id: 'call_1', type: 'function', function: { name: 'read_file', arguments: '{"path":"a.txt"}' } }],
      },
    }],
    usage: { prompt_tokens: 10, completion_tokens: 4, prompt_tokens_details: { cached_tokens: 3 }, completion_tokens_details: { reasoning_tokens: 2 } },
  }, { model: 'demo-model' })

  assert.equal(res.object, 'response')
  assert.equal(res.status, 'completed')
  assert.equal(res.model, 'demo-model')
  assert.equal(res.output.length, 2)
  assert.equal(res.output[0].type, 'message')
  assert.deepEqual(res.output[0].content, [{ type: 'output_text', text: '先读文件', annotations: [] }])
  assert.equal(res.output[1].type, 'function_call')
  assert.equal(res.output[1].call_id, 'call_1')
  assert.equal(res.output[1].name, 'read_file')
  assert.equal(res.output[1].arguments, '{"path":"a.txt"}')
  assert.deepEqual(res.usage, {
    input_tokens: 10,
    input_tokens_details: { cached_tokens: 3 },
    output_tokens: 4,
    output_tokens_details: { reasoning_tokens: 2 },
    total_tokens: 14,
  })
  assert.deepEqual(translateUsage({ prompt_tokens: 1, completion_tokens: 2 }), {
    input_tokens: 1,
    input_tokens_details: { cached_tokens: 0 },
    output_tokens: 2,
    output_tokens_details: { reasoning_tokens: 0 },
    total_tokens: 3,
  })
})

test('translateResponse：reasoning_content → 排在最前的 reasoning item', () => {
  const res = translateResponse({
    choices: [{ message: { role: 'assistant', content: '好', reasoning_content: '先想一下' } }],
  }, { model: 'demo-model' })
  assert.equal(res.output.length, 2)
  assert.equal(res.output[0].type, 'reasoning')
  assert.deepEqual(res.output[0].summary, [{ type: 'summary_text', text: '先想一下' }])
  assert.equal(res.output[1].type, 'message')
  assert.equal(res.output[1].content[0].text, '好')
})

// ──────────── 纯翻译：流式 ────────────

test('流式翻译：created → 文本增量 → 工具调用增量 → completed', () => {
  const tr = createResponsesStreamTranslator({ model: 'demo-model', id: 'resp_fixed' })
  const evs = []
  evs.push(...tr.start())
  evs.push(...tr.push({ choices: [{ delta: { reasoning_content: '想一想' } }] }))
  evs.push(...tr.push({ choices: [{ delta: { content: 'he' } }] }))
  evs.push(...tr.push({ choices: [{ delta: { content: 'llo' } }] }))
  evs.push(...tr.push({ choices: [{ delta: { tool_calls: [{ index: 0, id: 'call_1', type: 'function', function: { name: 'read_file', arguments: '{"pa' } }] } }] }))
  evs.push(...tr.push({ choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: 'th":"a.txt"}' } }] } }] }))
  evs.push(...tr.push({ choices: [{ delta: {}, finish_reason: 'tool_calls' }] }))
  evs.push(...tr.push({ choices: [], usage: { prompt_tokens: 12, completion_tokens: 5 } }))
  evs.push(...tr.finish())
  evs.push(...tr.finish()) // 幂等

  const types = evs.map(e => e.type)
  assert.deepEqual(types.slice(0, 2), ['response.created', 'response.in_progress'])
  assert.equal(evs[0].data.response.id, 'resp_fixed')
  assert.equal(evs[0].data.response.status, 'in_progress')
  assert.equal(types.at(-1), 'response.completed')
  assert.ok(types.includes('response.output_item.added'))
  assert.ok(types.includes('response.content_part.added'))
  assert.deepEqual(
    evs.filter(e => e.type === 'response.output_text.delta').map(e => e.data.delta),
    ['he', 'llo'],
  )
  // 推理内容 → reasoning item + summary 增量（Codex CLI 靠这条拿到思考内容）
  const rsAdded = evs.find(e => e.type === 'response.output_item.added' && e.data.item.type === 'reasoning')
  assert.ok(rsAdded)
  assert.ok(types.includes('response.reasoning_summary_part.added'))
  assert.deepEqual(
    evs.filter(e => e.type === 'response.reasoning_summary_text.delta').map(e => e.data.delta),
    ['想一想'],
  )
  assert.ok(types.includes('response.reasoning_summary_text.done'))
  assert.ok(types.includes('response.reasoning_summary_part.done'))
  assert.deepEqual(
    evs.filter(e => e.type === 'response.function_call_arguments.delta').map(e => e.data.delta),
    ['{"pa', 'th":"a.txt"}'],
  )
  const completed = evs.at(-1).data.response
  assert.equal(completed.status, 'completed')
  assert.equal(completed.output.length, 3)
  assert.equal(completed.output[0].type, 'reasoning')
  assert.deepEqual(completed.output[0].summary, [{ type: 'summary_text', text: '想一想' }])
  assert.equal(completed.output[1].type, 'message')
  assert.equal(completed.output[1].content[0].text, 'hello')
  assert.equal(completed.output[2].type, 'function_call')
  assert.equal(completed.output[2].name, 'read_file')
  assert.equal(completed.output[2].arguments, '{"path":"a.txt"}')
  assert.equal(completed.output[2].call_id, 'call_1')
  assert.deepEqual(completed.usage, {
    input_tokens: 12,
    input_tokens_details: { cached_tokens: 0 },
    output_tokens: 5,
    output_tokens_details: { reasoning_tokens: 0 },
    total_tokens: 17,
  })
})

test('流式翻译：正文开始后才到的 reasoning_content 不再另开 reasoning item', () => {
  const tr = createResponsesStreamTranslator({ model: 'm' })
  tr.start()
  const evs = [
    ...tr.push({ choices: [{ delta: { content: '好' } }] }),
    ...tr.push({ choices: [{ delta: { reasoning_content: '迟到的思考' } }] }),
    ...tr.finish(),
  ]
  assert.equal(evs.filter(e => e.type === 'response.reasoning_summary_text.delta').length, 0)
  assert.equal(evs.at(-1).data.response.output.length, 1)
  assert.equal(evs.at(-1).data.response.output[0].type, 'message')
})

test('流式翻译：没有文本只有工具调用 / fail 终态 / token 估算', () => {
  const tr = createResponsesStreamTranslator({ model: 'm' })
  tr.start()
  const evs = [
    ...tr.push({ choices: [{ delta: { tool_calls: [{ index: 0, id: 'call_9', function: { name: 'ls', arguments: '{}' } }] } }] }),
    ...tr.finish(),
  ]
  const done = evs.find(e => e.type === 'response.output_item.done')
  assert.equal(done.data.item.type, 'function_call')
  assert.equal(done.data.item.name, 'ls')
  assert.equal(evs.at(-1).data.response.output.length, 1)

  const bad = createResponsesStreamTranslator({ model: 'm' })
  bad.start()
  const failed = bad.fail(502, '断了')
  assert.equal(failed.length, 1)
  assert.equal(failed[0].type, 'response.failed')
  assert.equal(failed[0].data.response.status, 'failed')
  assert.equal(failed[0].data.response.error.message, '断了')

  assert.equal(responsesErrorType(400), 'invalid_request_error')
  assert.equal(responsesErrorType(404), 'not_found_error')
  assert.equal(responsesErrorType(429), 'rate_limit_error')
  assert.deepEqual(responsesError(401, '没登录'), {
    error: { message: '没登录', type: 'authentication_error' },
  })
  assert.equal(estimateTokens({ input: '12345678' }), 2)
  assert.ok(estimateTokens({ instructions: 'abcd', input: [{ type: 'message', role: 'user', content: [{ type: 'input_image', image_url: 'x' }] }] }) >= 1)
})

// ──────────── 路由集成 ────────────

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
      seen.push({ auth: req.headers.authorization, body, url: req.url })
      const lastText = JSON.stringify(body.messages || [])
      if (lastText.includes('trigger-error')) {
        res.writeHead(429, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: { message: '上游限流' } }))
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

test('/v1/responses：非流式、流式、鉴权与错误形状', async () => {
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
      body: JSON.stringify({ name: 'codex', allowModels: created.model.id, scopes: ['models:read', 'chat:invoke'] }),
    })).json()
    const authHeaders = { Authorization: `Bearer ${keyRes.key}`, 'Content-Type': 'application/json' }

    // 未带密钥 401
    assert.equal((await fetch(`${base}/v1/responses`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 401)

    // 1) 非流式
    const r1 = await fetch(`${base}/v1/responses`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({
        model: 'demo-model',
        instructions: '系统提示',
        input: [{ type: 'message', role: 'user', content: [{ type: 'input_text', text: '回复一个字：好' }] }],
        max_output_tokens: 64,
      }),
    })
    assert.equal(r1.status, 200)
    const obj = await r1.json()
    assert.equal(obj.object, 'response')
    assert.equal(obj.status, 'completed')
    assert.equal(obj.output[0].content[0].text, '好')
    assert.equal(obj.usage.input_tokens, 10)
    assert.equal(obj.usage.output_tokens, 3)
    const seen1 = upstream.seen.at(-1)
    assert.equal(seen1.url, '/v1/chat/completions')
    assert.equal(seen1.auth, 'Bearer sk-upstream-secret')
    assert.equal(seen1.body.model, 'demo-model')
    assert.equal(seen1.body.max_tokens, 64)
    assert.equal(seen1.body.messages[0].role, 'system')
    assert.equal(seen1.body.messages[0].content, '系统提示')
    assert.equal(seen1.body.messages[1].content, '回复一个字：好')

    // 2) 流式
    const streamRes = await fetch(`${base}/v1/responses`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({
        model: 'demo-model', stream: true,
        input: [{ type: 'message', role: 'user', content: [{ type: 'input_text', text: 'hi' }] }],
        tools: [{ type: 'function', name: 'read_file', description: '读文件', parameters: { type: 'object', properties: { path: { type: 'string' } } } }],
        tool_choice: 'auto',
      }),
    })
    assert.equal(streamRes.status, 200)
    assert.match(streamRes.headers.get('content-type') || '', /text\/event-stream/)
    const events = parseSse(await streamRes.text())
    assert.equal(events[0].event, 'response.created')
    assert.ok(events.some(e => e.event === 'response.output_text.delta' && e.data.delta === 'hel'))
    const args = events.filter(e => e.event === 'response.function_call_arguments.delta').map(e => e.data.delta).join('')
    assert.deepEqual(JSON.parse(args), { path: 'a.txt' })
    assert.equal(events.at(-1).event, 'response.completed')
    assert.equal(events.at(-1).data.response.output.length, 3)
    assert.equal(events.at(-1).data.response.output[0].type, 'reasoning')
    assert.ok(events.some(e => e.event === 'response.reasoning_summary_text.delta' && e.data.delta === '先思考'))
    assert.equal(upstream.seen.at(-1).body.stream_options.include_usage, true)
    assert.equal(upstream.seen.at(-1).body.tools[0].function.name, 'read_file')

    // 3) 上游错误透传（429）
    const r3 = await fetch(`${base}/v1/responses`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ model: 'demo-model', input: 'trigger-error' }),
    })
    assert.equal(r3.status, 429)
    const err3 = await r3.json()
    assert.equal(err3.error.type, 'rate_limit_error')
    assert.match(err3.error.message, /上游限流/)

    // 4) 模型不存在 404
    const r4 = await fetch(`${base}/v1/responses`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ model: 'no-such-model', input: 'hi' }),
    })
    assert.equal(r4.status, 404)
    assert.equal((await r4.json()).error.type, 'not_found_error')
  } finally {
    server.close()
    db.close()
    upstream.server.close()
  }
})
