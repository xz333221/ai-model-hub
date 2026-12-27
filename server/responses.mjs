// OpenAI Responses API 协议 ↔ OpenAI chat/completions 翻译层（纯函数，便于单测）。
// 用途：Codex CLI（codex exec）只支持 wire_api = "responses"，模型中心把 /v1/responses
// 翻译到上游的 /v1/chat/completions；与 anthropic.mjs 的 Messages 兼容层同一套思路。
import { randomUUID } from 'node:crypto'

const genId = (prefix) => `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 24)}`
export const newResponseId = () => genId('resp')
export const newItemId = (prefix = 'msg') => genId(prefix)
export const newCallId = () => genId('call')

/** OpenAI 风格错误码 → Responses error.type */
export function responsesErrorType(status) {
  switch (Number(status)) {
    case 400: return 'invalid_request_error'
    case 401: return 'authentication_error'
    case 403: return 'permission_error'
    case 404: return 'not_found_error'
    case 429: return 'rate_limit_error'
    default: return 'server_error'
  }
}

export function responsesError(status, message) {
  return { error: { message: String(message || `上游返回 HTTP ${status}`), type: responsesErrorType(status) } }
}

export function formatSse(event, data) {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

function textFromContentPart(part) {
  if (typeof part === 'string') return part
  if (!part || typeof part !== 'object') return ''
  if (typeof part.text === 'string') return part.text
  if (typeof part.content === 'string') return part.content
  return ''
}

function imageUrlFromPart(part) {
  if (!part || typeof part !== 'object') return ''
  const raw = part.image_url ?? part.url ?? part.image_url?.url
  if (typeof raw === 'string') return raw
  if (raw && typeof raw === 'object' && typeof raw.url === 'string') return raw.url
  if (typeof part.data === 'string') {
    const mime = typeof part.media_type === 'string' ? part.media_type : 'image/png'
    return `data:${mime};base64,${part.data}`
  }
  return ''
}

function convertContentParts(content) {
  if (typeof content === 'string') return { text: content, hasImages: false, parts: [] }
  if (!Array.isArray(content)) return { text: '', hasImages: false, parts: [] }
  const texts = []
  const parts = []
  let hasImages = false
  for (const part of content) {
    if (!part || typeof part !== 'object') {
      if (typeof part === 'string') texts.push(part)
      continue
    }
    if (part.type === 'input_image' || part.type === 'image_url' || part.type === 'image') {
      const url = imageUrlFromPart(part)
      if (url) {
        hasImages = true
        parts.push({ type: 'image_url', image_url: { url } })
      }
      continue
    }
    if (part.type === 'input_text' || part.type === 'output_text' || part.type === 'text' || part.text != null) {
      const text = textFromContentPart(part)
      if (text) {
        texts.push(text)
        parts.push({ type: 'text', text })
      }
    }
  }
  return { text: texts.join('\n'), hasImages, parts }
}

function translateToolChoice(choice) {
  if (!choice) return undefined
  if (typeof choice === 'string') return choice
  if (typeof choice !== 'object') return undefined
  if (choice.type === 'function' && choice.name) {
    return { type: 'function', function: { name: choice.name } }
  }
  return undefined
}

function translateTools(tools) {
  if (!Array.isArray(tools)) return []
  const out = []
  for (const tool of tools) {
    if (!tool || typeof tool !== 'object') continue
    if (tool.type !== 'function') continue // web_search / 自定义 namespace 等上游不支持，略过
    if (!tool.name) continue
    const fn = {
      name: tool.name,
      description: typeof tool.description === 'string' ? tool.description : '',
      parameters: tool.parameters && typeof tool.parameters === 'object' ? tool.parameters : { type: 'object', properties: {} },
    }
    out.push({ type: 'function', function: fn })
  }
  return out
}

/**
 * Responses 请求 → OpenAI chat/completions 请求体。
 * options.model 用于覆盖上游模型名（模型中心里配置的真实模型）。
 */
export function translateRequest(body = {}, options = {}) {
  const input = body && typeof body === 'object' ? body : {}
  const messages = []
  const systemParts = []

  if (typeof input.instructions === 'string' && input.instructions.trim()) {
    systemParts.push(input.instructions)
  }

  const pushAssistant = (pending) => {
    if (!pending) return
    const hasText = typeof pending.text === 'string' && pending.text.length > 0
    const hasTools = pending.toolCalls.length > 0
    if (!hasText && !hasTools && !pending.reasoning) return
    const msg = { role: 'assistant', content: hasText ? pending.text : (hasTools ? null : '') }
    if (pending.reasoning) msg.reasoning_content = pending.reasoning
    if (hasTools) msg.tool_calls = pending.toolCalls
    messages.push(msg)
  }

  let pendingAssistant = null
  const inputItems = typeof input.input === 'string'
    ? [{ type: 'message', role: 'user', content: input.input }]
    : (Array.isArray(input.input) ? input.input : [])

  for (const item of inputItems) {
    if (!item || typeof item !== 'object') {
      if (typeof item === 'string' && item) {
        pushAssistant(pendingAssistant); pendingAssistant = null
        messages.push({ role: 'user', content: item })
      }
      continue
    }

    if (item.type === 'function_call') {
      if (!pendingAssistant) pendingAssistant = { text: '', toolCalls: [], reasoning: '' }
      pendingAssistant.toolCalls.push({
        id: item.call_id || item.id || newCallId(),
        type: 'function',
        function: {
          name: item.name || '',
          arguments: typeof item.arguments === 'string' ? item.arguments : JSON.stringify(item.arguments ?? {}),
        },
      })
      continue
    }
    if (item.type === 'function_call_output') {
      pushAssistant(pendingAssistant); pendingAssistant = null
      const output = typeof item.output === 'string'
        ? item.output
        : (Array.isArray(item.output)
          ? item.output.map(p => textFromContentPart(p)).filter(Boolean).join('\n')
          : JSON.stringify(item.output ?? ''))
      messages.push({ role: 'tool', tool_call_id: item.call_id || item.id || '', content: output })
      continue
    }
    if (item.type === 'reasoning') {
      if (!pendingAssistant) pendingAssistant = { text: '', toolCalls: [], reasoning: '' }
      const parts = Array.isArray(item.summary) ? item.summary : []
      const text = parts.map(p => textFromContentPart(p)).filter(Boolean).join('\n')
      if (text) pendingAssistant.reasoning = pendingAssistant.reasoning ? `${pendingAssistant.reasoning}\n${text}` : text
      continue
    }

    const role = item.role === 'assistant' ? 'assistant'
      : (item.role === 'developer' || item.role === 'system' ? 'system' : 'user')
    const content = convertContentParts(item.content)

    if (role === 'system') {
      if (content.text) systemParts.push(content.text)
      continue
    }
    if (role === 'assistant') {
      if (!pendingAssistant) pendingAssistant = { text: '', toolCalls: [], reasoning: '' }
      if (content.text) {
        pendingAssistant.text = pendingAssistant.text ? `${pendingAssistant.text}\n${content.text}` : content.text
      }
      continue
    }
    pushAssistant(pendingAssistant); pendingAssistant = null
    if (content.hasImages) {
      messages.push({ role: 'user', content: content.parts })
    } else {
      messages.push({ role: 'user', content: content.text })
    }
  }
  pushAssistant(pendingAssistant)

  if (systemParts.length > 0) {
    messages.unshift({ role: 'system', content: systemParts.join('\n\n') })
  }

  const out = {
    model: options.model || input.model,
    messages,
    stream: input.stream === true,
  }
  if (out.stream) out.stream_options = { include_usage: true }
  if (Number.isFinite(input.max_output_tokens) && input.max_output_tokens > 0) out.max_tokens = input.max_output_tokens
  if (Number.isFinite(input.temperature)) out.temperature = input.temperature
  if (Number.isFinite(input.top_p)) out.top_p = input.top_p
  const tools = translateTools(input.tools)
  if (tools.length > 0) {
    out.tools = tools
    const tc = translateToolChoice(input.tool_choice)
    if (tc !== undefined) out.tool_choice = tc
    if (typeof input.parallel_tool_calls === 'boolean') out.parallel_tool_calls = input.parallel_tool_calls
  }
  return out
}

export function translateUsage(usage) {
  const u = usage && typeof usage === 'object' ? usage : {}
  const inputTokens = Number(u.prompt_tokens || 0)
  const outputTokens = Number(u.completion_tokens || 0)
  const cached = Number(u.prompt_tokens_details?.cached_tokens || 0)
  const reasoning = Number(u.completion_tokens_details?.reasoning_tokens || 0)
  return {
    input_tokens: inputTokens,
    input_tokens_details: { cached_tokens: cached },
    output_tokens: outputTokens,
    output_tokens_details: { reasoning_tokens: reasoning },
    total_tokens: Number(u.total_tokens || (inputTokens + outputTokens)),
  }
}

function parseArgs(raw) {
  if (raw == null) return ''
  return typeof raw === 'string' ? raw : JSON.stringify(raw)
}

/** 非流式：chat.completion → Responses 对象 */
export function translateResponse(chat, { model = '', id } = {}) {
  const choice = Array.isArray(chat?.choices) ? chat.choices[0] : null
  const msg = choice?.message && typeof choice.message === 'object' ? choice.message : {}
  const output = []
  const content = typeof msg.content === 'string' ? msg.content : ''
  // 推理内容（上游 chat/completions 的 reasoning_content）→ Responses 的 reasoning item。
  // 必须排在 message / function_call 之前，与流式那套的时序一致。
  const reasoning = typeof msg.reasoning_content === 'string' ? msg.reasoning_content : ''
  if (reasoning) {
    output.push({
      id: newItemId('rs'),
      type: 'reasoning',
      summary: [{ type: 'summary_text', text: reasoning }],
    })
  }
  if (content) {
    output.push({
      id: newItemId(),
      type: 'message',
      status: 'completed',
      role: 'assistant',
      content: [{ type: 'output_text', text: content, annotations: [] }],
    })
  }
  for (const tc of Array.isArray(msg.tool_calls) ? msg.tool_calls : []) {
    if (!tc) continue
    output.push({
      id: newItemId('fc'),
      type: 'function_call',
      status: 'completed',
      arguments: parseArgs(tc.function?.arguments),
      call_id: tc.id || newCallId(),
      name: tc.function?.name || '',
    })
  }
  if (output.length === 0) {
    output.push({
      id: newItemId(),
      type: 'message',
      status: 'completed',
      role: 'assistant',
      content: [{ type: 'output_text', text: content, annotations: [] }],
    })
  }
  return {
    id: id || newResponseId(),
    object: 'response',
    created_at: Math.floor(Date.now() / 1000),
    status: 'completed',
    model: model || chat?.model || '',
    output,
    usage: translateUsage(chat?.usage),
  }
}

/**
 * OpenAI SSE 分块 → Responses SSE 事件状态机。
 * push(chunk) / start() / finish() / fail(status, message) 返回事件数组 [{type, data}]。
 */
export function createResponsesStreamTranslator({ model = '', id } = {}) {
  const responseId = id || newResponseId()
  const createdAt = Math.floor(Date.now() / 1000)
  const output = []
  let reasoningItem = null
  let textItem = null
  let nextIndex = 0
  let started = false
  let finished = false
  let openaiUsage = null
  const toolItems = new Map()
  const out = []

  const emit = (type, data) => { out.push({ type, data }) }
  const drain = () => out.splice(0, out.length)
  const baseResponse = (status) => ({
    id: responseId,
    object: 'response',
    created_at: createdAt,
    status,
    model,
    output: [],
  })

  function ensureStart() {
    if (started) return
    started = true
    emit('response.created', { type: 'response.created', response: baseResponse('in_progress') })
    emit('response.in_progress', { type: 'response.in_progress', response: baseResponse('in_progress') })
  }

  // 上游 chat/completions 的 delta.reasoning_content（DeepSeek / 百炼等模型的思考内容）
  // → Responses 协议的 reasoning item + reasoning summary 事件流。
  // Codex CLI 只认摘要这一路：它把 summary 聚成 ThreadItem::Reasoning，`exec --json` 再以
  // { type:'reasoning', text } 事件吐出来（zen-gitsync 等消费端据此显示「思考过程」）。
  // 事件字段与 OpenAI 官方 Responses 流对齐（item_id / output_index / summary_index / part）。
  // 与 anthropic.mjs 的 thinking 块同一条时序约束：只能排在正文 / 工具调用之前。
  function ensureReasoningItem() {
    if (reasoningItem) return reasoningItem
    reasoningItem = { id: newItemId('rs'), outputIndex: nextIndex++, text: '' }
    emit('response.output_item.added', {
      type: 'response.output_item.added',
      output_index: reasoningItem.outputIndex,
      item: { id: reasoningItem.id, type: 'reasoning', summary: [] },
    })
    emit('response.reasoning_summary_part.added', {
      type: 'response.reasoning_summary_part.added',
      item_id: reasoningItem.id,
      output_index: reasoningItem.outputIndex,
      summary_index: 0,
      part: { type: 'summary_text', text: '' },
    })
    return reasoningItem
  }

  function ensureTextItem() {
    if (textItem) return textItem
    textItem = { id: newItemId(), outputIndex: nextIndex++, text: '' }
    emit('response.output_item.added', {
      type: 'response.output_item.added',
      output_index: textItem.outputIndex,
      item: { id: textItem.id, type: 'message', status: 'in_progress', role: 'assistant', content: [] },
    })
    emit('response.content_part.added', {
      type: 'response.content_part.added',
      item_id: textItem.id,
      output_index: textItem.outputIndex,
      content_index: 0,
      part: { type: 'output_text', text: '', annotations: [] },
    })
    return textItem
  }

  function start() {
    ensureStart()
    return drain()
  }

  function push(chunk) {
    ensureStart()
    if (!chunk || typeof chunk !== 'object') return drain()
    if (chunk.usage && typeof chunk.usage === 'object') openaiUsage = chunk.usage
    const choice = Array.isArray(chunk.choices) ? chunk.choices[0] : null
    if (!choice) return drain()
    const delta = choice.delta && typeof choice.delta === 'object' ? choice.delta : {}

    // 推理内容：上游 reasoning_content → reasoning summary 增量。
    // 正文 / 工具调用开始后再来的推理不再另开 item（summary 必须排在输出最前面）。
    const reasoning = typeof delta.reasoning_content === 'string' ? delta.reasoning_content : ''
    if (reasoning.length > 0 && (reasoningItem || (!textItem && toolItems.size === 0))) {
      const item = ensureReasoningItem()
      item.text += reasoning
      emit('response.reasoning_summary_text.delta', {
        type: 'response.reasoning_summary_text.delta',
        item_id: item.id,
        output_index: item.outputIndex,
        summary_index: 0,
        delta: reasoning,
      })
    }

    if (typeof delta.content === 'string' && delta.content.length > 0) {
      const item = ensureTextItem()
      item.text += delta.content
      emit('response.output_text.delta', {
        type: 'response.output_text.delta',
        item_id: item.id,
        output_index: item.outputIndex,
        content_index: 0,
        delta: delta.content,
      })
    }

    for (const tc of Array.isArray(delta.tool_calls) ? delta.tool_calls : []) {
      if (!tc || typeof tc !== 'object') continue
      const key = Number.isInteger(tc.index) ? tc.index : 0
      let rec = toolItems.get(key)
      if (!rec) {
        rec = {
          id: newItemId('fc'),
          outputIndex: nextIndex++,
          callId: tc.id || newCallId(),
          name: '',
          arguments: '',
          started: false,
        }
        toolItems.set(key, rec)
      }
      if (!rec.started && tc.id) rec.callId = tc.id
      if (typeof tc.function?.name === 'string' && tc.function.name) {
        rec.name += tc.function.name
      }
      if (!rec.started && (rec.name || tc.function?.arguments || tc.id)) {
        rec.started = true
        emit('response.output_item.added', {
          type: 'response.output_item.added',
          output_index: rec.outputIndex,
          item: {
            id: rec.id,
            type: 'function_call',
            status: 'in_progress',
            arguments: '',
            call_id: rec.callId,
            name: rec.name,
          },
        })
      }
      const args = tc.function?.arguments
      if (typeof args === 'string' && args.length > 0) {
        rec.arguments += args
        emit('response.function_call_arguments.delta', {
          type: 'response.function_call_arguments.delta',
          item_id: rec.id,
          output_index: rec.outputIndex,
          delta: args,
        })
      }
    }
    return drain()
  }

  function finish() {
    if (finished) return drain()
    ensureStart()
    finished = true

    if (reasoningItem) {
      emit('response.reasoning_summary_text.done', {
        type: 'response.reasoning_summary_text.done',
        item_id: reasoningItem.id,
        output_index: reasoningItem.outputIndex,
        summary_index: 0,
        text: reasoningItem.text,
      })
      emit('response.reasoning_summary_part.done', {
        type: 'response.reasoning_summary_part.done',
        item_id: reasoningItem.id,
        output_index: reasoningItem.outputIndex,
        summary_index: 0,
        part: { type: 'summary_text', text: reasoningItem.text },
      })
      emit('response.output_item.done', {
        type: 'response.output_item.done',
        output_index: reasoningItem.outputIndex,
        item: {
          id: reasoningItem.id,
          type: 'reasoning',
          summary: [{ type: 'summary_text', text: reasoningItem.text }],
        },
      })
      output.push({
        id: reasoningItem.id,
        type: 'reasoning',
        summary: [{ type: 'summary_text', text: reasoningItem.text }],
      })
    }

    if (textItem) {
      emit('response.output_text.done', {
        type: 'response.output_text.done',
        item_id: textItem.id,
        output_index: textItem.outputIndex,
        content_index: 0,
        text: textItem.text,
      })
      emit('response.content_part.done', {
        type: 'response.content_part.done',
        item_id: textItem.id,
        output_index: textItem.outputIndex,
        content_index: 0,
        part: { type: 'output_text', text: textItem.text, annotations: [] },
      })
      emit('response.output_item.done', {
        type: 'response.output_item.done',
        output_index: textItem.outputIndex,
        item: {
          id: textItem.id,
          type: 'message',
          status: 'completed',
          role: 'assistant',
          content: [{ type: 'output_text', text: textItem.text, annotations: [] }],
        },
      })
      output.push({
        id: textItem.id,
        type: 'message',
        status: 'completed',
        role: 'assistant',
        content: [{ type: 'output_text', text: textItem.text, annotations: [] }],
      })
    }

    const tools = [...toolItems.values()].sort((a, b) => a.outputIndex - b.outputIndex)
    for (const rec of tools) {
      if (rec.name && !rec.started) {
        rec.started = true
        emit('response.output_item.added', {
          type: 'response.output_item.added',
          output_index: rec.outputIndex,
          item: {
            id: rec.id,
            type: 'function_call',
            status: 'in_progress',
            arguments: '',
            call_id: rec.callId,
            name: rec.name,
          },
        })
      }
      emit('response.function_call_arguments.done', {
        type: 'response.function_call_arguments.done',
        item_id: rec.id,
        output_index: rec.outputIndex,
        name: rec.name,
        arguments: rec.arguments,
      })
      emit('response.output_item.done', {
        type: 'response.output_item.done',
        output_index: rec.outputIndex,
        item: {
          id: rec.id,
          type: 'function_call',
          status: 'completed',
          arguments: rec.arguments,
          call_id: rec.callId,
          name: rec.name,
        },
      })
      output.push({
        id: rec.id,
        type: 'function_call',
        status: 'completed',
        arguments: rec.arguments,
        call_id: rec.callId,
        name: rec.name,
      })
    }

    const response = {
      id: responseId,
      object: 'response',
      created_at: createdAt,
      status: 'completed',
      model,
      output,
      usage: translateUsage(openaiUsage),
    }
    emit('response.completed', { type: 'response.completed', response })
    return drain()
  }

  function fail(status, message) {
    if (finished) return drain()
    ensureStart()
    finished = true
    emit('response.failed', {
      type: 'response.failed',
      response: {
        id: responseId,
        object: 'response',
        created_at: createdAt,
        status: 'failed',
        model,
        output,
        error: { code: String(status || 500), message: String(message || '上游调用失败') },
        usage: translateUsage(openaiUsage),
      },
    })
    return drain()
  }

  return {
    start,
    push,
    finish,
    fail,
    getUsage: () => openaiUsage,
  }
}

export function estimateTokens(body = {}) {
  const chunks = []
  const push = (v) => { if (typeof v === 'string') chunks.push(v) }
  if (typeof body?.instructions === 'string') push(body.instructions)
  const items = typeof body?.input === 'string' ? [{ content: body.input }] : (Array.isArray(body?.input) ? body.input : [])
  for (const item of items) {
    if (!item || typeof item !== 'object') continue
    if (typeof item.content === 'string') push(item.content)
    else if (Array.isArray(item.content)) {
      for (const part of item.content) {
        if (!part || typeof part !== 'object') continue
        if (typeof part.text === 'string') push(part.text)
        else if (part.type === 'input_image' || part.type === 'image_url') chunks.push('image')
      }
    }
    if (typeof item.arguments === 'string') push(item.arguments)
    if (typeof item.output === 'string') push(item.output)
  }
  for (const tool of Array.isArray(body?.tools) ? body.tools : []) {
    if (!tool || typeof tool !== 'object') continue
    push(tool.name)
    push(tool.description)
    try { push(JSON.stringify(tool.parameters ?? {})) } catch { /* ignore */ }
  }
  return Math.max(1, Math.ceil(chunks.join('\n').length / 4))
}
