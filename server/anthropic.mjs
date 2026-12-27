// Anthropic Messages 协议 ↔ OpenAI chat/completions 翻译层（纯函数，便于单测）。
import { randomUUID } from 'node:crypto'

const genId = (prefix) => `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 24)}`
export const newMessageId = () => genId('msg')
export const newToolUseId = () => genId('toolu')

/** Anthropic HTTP/错误码 → Anthropic error.type */
export function anthropicErrorType(status) {
  switch (Number(status)) {
    case 401: return 'authentication_error'
    case 403: return 'permission_error'
    case 404: return 'not_found_error'
    case 429: return 'rate_limit_error'
    default: return 'api_error'
  }
}

/** 构造 Anthropic 错误体（HTTP 响应与非流式/流式共用） */
export function anthropicError(status, message) {
  return {
    type: 'error',
    error: {
      type: anthropicErrorType(status),
      message: String(message || `上游返回 HTTP ${status}`),
    },
  }
}

/** SSE 事件帧 */
export function formatSse(event, data) {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

/** OpenAI finish_reason → Anthropic stop_reason */
export function mapStopReason(reason) {
  switch (reason) {
    case 'stop': return 'end_turn'
    case 'length': return 'max_tokens'
    case 'tool_calls':
    case 'function_call': return 'tool_use'
    case 'content_filter': return 'end_turn'
    default: return 'end_turn'
  }
}

function systemToText(system) {
  if (typeof system === 'string') return system
  if (!Array.isArray(system)) return ''
  return system
    .map(b => (b && typeof b === 'object' ? (typeof b.text === 'string' ? b.text : '') : typeof b === 'string' ? b : ''))
    .filter(Boolean)
    .join('\n')
}

function imageUrlFromSource(source) {
  if (!source || typeof source !== 'object') return ''
  if (source.type === 'base64') {
    if (!source.data) return ''
    return `data:${source.media_type || 'image/png'};base64,${source.data}`
  }
  if (source.type === 'url') return source.url || ''
  return ''
}

function toolResultParts(block) {
  let text = ''
  const images = []
  if (typeof block.content === 'string') {
    text = block.content
  } else if (Array.isArray(block.content)) {
    const texts = []
    for (const c of block.content) {
      if (typeof c === 'string') {
        if (c) texts.push(c)
      } else if (!c || typeof c !== 'object') {
        continue
      } else if (c.type === 'text') {
        if (c.text) texts.push(c.text)
      } else if (c.type === 'image') {
        const url = imageUrlFromSource(c.source)
        if (url) images.push(url)
      }
    }
    text = texts.join('\n')
  } else if (block.content != null) {
    text = String(block.content)
  }
  if (block.is_error) text = text ? `Error: ${text}` : 'Error'
  return { text, images }
}

function translateToolChoice(choice) {
  if (!choice) return undefined
  if (typeof choice === 'string') return choice
  if (typeof choice !== 'object') return undefined
  switch (choice.type) {
    case 'auto': return 'auto'
    case 'any': return 'required'
    case 'none': return 'none'
    case 'tool':
      if (!choice.name) return undefined
      return { type: 'function', function: { name: choice.name } }
    default: return undefined
  }
}

/**
 * Anthropic Messages 请求 → OpenAI chat/completions 请求体。
 * options.model 用于覆盖上游模型名（中心里配置的真实模型）。
 */
export function translateRequest(body = {}, options = {}) {
  const input = body && typeof body === 'object' ? body : {}
  const messages = []

  const systemText = systemToText(input.system)
  if (systemText) messages.push({ role: 'system', content: systemText })

  for (const m of Array.isArray(input.messages) ? input.messages : []) {
    if (!m || typeof m !== 'object') continue
    const role = m.role === 'assistant' ? 'assistant' : 'user'
    if (typeof m.content === 'string') {
      messages.push({ role, content: m.content })
      continue
    }
    const blocks = Array.isArray(m.content) ? m.content : []
    if (role === 'assistant') {
      let text = ''
      const toolCalls = []
      const reasoningParts = []
      let hasReasoning = false
      for (const b of blocks) {
        if (!b || typeof b !== 'object') continue
        if (b.type === 'text') {
          text += typeof b.text === 'string' ? b.text : ''
        } else if (b.type === 'tool_use') {
          toolCalls.push({
            id: b.id || genId('call'),
            type: 'function',
            function: {
              name: b.name || '',
              arguments: JSON.stringify(b.input ?? {}),
            },
          })
        } else if (b.type === 'thinking') {
          hasReasoning = true
          if (typeof b.thinking === 'string' && b.thinking) reasoningParts.push(b.thinking)
        } else if (b.type === 'redacted_thinking') {
          hasReasoning = true
          reasoningParts.push('[redacted thinking]')
        }
      }
      const msg = { role: 'assistant', content: text || (toolCalls.length ? null : '') }
      if (toolCalls.length) msg.tool_calls = toolCalls
      if (hasReasoning) msg.reasoning_content = reasoningParts.join('\n')
      messages.push(msg)
      continue
    }

    // user
    const parts = []
    const toolMessages = []
    const toolMediaParts = []
    for (const b of blocks) {
      if (!b || typeof b !== 'object') continue
      if (b.type === 'text') {
        parts.push({ type: 'text', text: typeof b.text === 'string' ? b.text : '' })
      } else if (b.type === 'image') {
        const url = imageUrlFromSource(b.source)
        if (url) parts.push({ type: 'image_url', image_url: { url } })
      } else if (b.type === 'tool_result') {
        const { text, images } = toolResultParts(b)
        toolMessages.push({
          role: 'tool',
          tool_call_id: b.tool_use_id || '',
          content: text,
        })
        for (const url of images) toolMediaParts.push({ type: 'image_url', image_url: { url } })
      }
      // thinking / redacted_thinking 丢弃
    }
    // tool 消息必须紧跟在带 tool_calls 的 assistant 消息之后
    for (const tm of toolMessages) messages.push(tm)
    // Chat tool 消息不能带图片：抽出的媒体紧跟 tool 消息补发，排在本轮普通用户内容之前
    if (toolMediaParts.length) messages.push({ role: 'user', content: toolMediaParts })
    if (parts.length) {
      const allText = parts.every(p => p.type === 'text')
      if (allText) {
        messages.push({ role: 'user', content: parts.map(p => p.text).join('\n') })
      } else {
        messages.push({ role: 'user', content: parts })
      }
    }
  }

  const out = {
    model: options.model || input.model || '',
    messages,
  }
  if (input.max_tokens != null) out.max_tokens = input.max_tokens
  if (typeof input.temperature === 'number') out.temperature = input.temperature
  if (typeof input.top_p === 'number') out.top_p = input.top_p
  if (input.stop_sequences != null) {
    out.stop = Array.isArray(input.stop_sequences)
      ? input.stop_sequences
      : [input.stop_sequences]
  }
  if (Array.isArray(input.tools) && input.tools.length) {
    const tools = input.tools
      .filter(t => t && typeof t === 'object' && (t.name || t.type === 'custom'))
      .map(t => ({
        type: 'function',
        function: {
          name: t.name || '',
          description: typeof t.description === 'string' ? t.description : '',
          parameters: t.input_schema || { type: 'object', properties: {} },
        },
      }))
    if (tools.length) {
      out.tools = tools
      const tc = translateToolChoice(input.tool_choice)
      if (tc !== undefined) out.tool_choice = tc
    }
  }
  const stream = input.stream === true
  if (stream) {
    out.stream = true
    out.stream_options = { include_usage: true }
  }
  return out
}

function parseToolArguments(raw) {
  if (raw && typeof raw === 'object') return raw
  if (typeof raw !== 'string' || !raw.trim()) return {}
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function translateUsage(openaiUsage) {
  const u = openaiUsage && typeof openaiUsage === 'object' ? openaiUsage : {}
  const promptTokens = Number(u.prompt_tokens) || 0
  const cached = typeof u.prompt_tokens_details?.cached_tokens === 'number'
    ? u.prompt_tokens_details.cached_tokens
    : null
  const usage = {
    input_tokens: Math.max(0, promptTokens - (cached ?? 0)),
    output_tokens: Number(u.completion_tokens) || 0,
  }
  if (cached != null) usage.cache_read_input_tokens = cached
  return usage
}

/** OpenAI 非流式响应 → Anthropic message */
export function translateResponse(openai = {}, options = {}) {
  const choice = Array.isArray(openai?.choices) ? (openai.choices[0] || {}) : {}
  const msg = choice.message || {}
  const content = []

  if (typeof msg.reasoning_content === 'string' && msg.reasoning_content.length > 0) {
    content.push({ type: 'thinking', thinking: msg.reasoning_content })
  }

  let text = ''
  if (typeof msg.content === 'string') {
    text = msg.content
  } else if (Array.isArray(msg.content)) {
    text = msg.content.map(p => (p && typeof p === 'object' && typeof p.text === 'string' ? p.text : '')).join('')
  }
  if (text) content.push({ type: 'text', text })

  const toolCalls = Array.isArray(msg.tool_calls) ? msg.tool_calls : []
  for (const tc of toolCalls) {
    if (!tc || typeof tc !== 'object') continue
    content.push({
      type: 'tool_use',
      id: tc.id || newToolUseId(),
      name: tc.function?.name || tc.name || '',
      input: parseToolArguments(tc.function?.arguments ?? tc.arguments),
    })
  }
  if (!toolCalls.length && msg.function_call && msg.function_call.name) {
    content.push({
      type: 'tool_use',
      id: genId('toolu'),
      name: msg.function_call.name,
      input: parseToolArguments(msg.function_call.arguments),
    })
  }

  return {
    id: newMessageId(),
    type: 'message',
    role: 'assistant',
    model: options.model || openai?.model || '',
    content,
    stop_reason: mapStopReason(choice.finish_reason),
    stop_sequence: null,
    usage: translateUsage(openai?.usage),
  }
}

/**
 * OpenAI SSE chunk → Anthropic SSE 事件流状态机。
 * push(chunk) / start() / finish() / fail(status, message) 均返回本次产生的事件数组 [{type, data}]。
 */
export function createAnthropicStreamTranslator({ model = '', id } = {}) {
  const messageId = id || newMessageId()
  let started = false
  let finished = false
  let nextIndex = 0
  let textBlockIndex = null
  let thinkingBlockIndex = null
  let openBlocks = []
  const closed = new Set()
  const toolBlocks = new Map()
  let stopReason = null
  let openaiUsage = null
  const out = []

  const emit = (type, data) => { out.push({ type, data }) }
  const drain = () => out.splice(0, out.length)

  function ensureStart() {
    if (started) return
    started = true
    emit('message_start', {
      type: 'message_start',
      message: {
        id: messageId,
        type: 'message',
        role: 'assistant',
        model,
        content: [],
        stop_reason: null,
        stop_sequence: null,
        usage: { input_tokens: 0, output_tokens: 0 },
      },
    })
  }

  function closeThinking() {
    if (thinkingBlockIndex == null || closed.has(thinkingBlockIndex)) return
    closed.add(thinkingBlockIndex)
    emit('content_block_stop', { type: 'content_block_stop', index: thinkingBlockIndex })
    openBlocks = openBlocks.filter(i => i !== thinkingBlockIndex)
  }

  function closeAllOpen() {
    for (const index of openBlocks) {
      if (closed.has(index)) continue
      closed.add(index)
      emit('content_block_stop', { type: 'content_block_stop', index })
    }
    openBlocks = []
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

    // 推理增量 → Anthropic thinking 块（必须排在 text / tool_use 之前）
    const reasoning = typeof delta.reasoning_content === 'string' ? delta.reasoning_content : ''
    if (reasoning.length > 0) {
      if (thinkingBlockIndex == null && textBlockIndex == null && toolBlocks.size === 0) {
        thinkingBlockIndex = nextIndex++
        emit('content_block_start', {
          type: 'content_block_start',
          index: thinkingBlockIndex,
          content_block: { type: 'thinking', thinking: '' },
        })
        openBlocks.push(thinkingBlockIndex)
      }
      if (thinkingBlockIndex != null && !closed.has(thinkingBlockIndex)) {
        emit('content_block_delta', {
          type: 'content_block_delta',
          index: thinkingBlockIndex,
          delta: { type: 'thinking_delta', thinking: reasoning },
        })
      }
    }

    // 文本增量
    if (typeof delta.content === 'string' && delta.content.length > 0) {
      closeThinking()
      if (textBlockIndex == null) {
        textBlockIndex = nextIndex++
        emit('content_block_start', {
          type: 'content_block_start',
          index: textBlockIndex,
          content_block: { type: 'text', text: '' },
        })
        openBlocks.push(textBlockIndex)
      }
      emit('content_block_delta', {
        type: 'content_block_delta',
        index: textBlockIndex,
        delta: { type: 'text_delta', text: delta.content },
      })
    }

    // 工具调用增量
    if (Array.isArray(delta.tool_calls) && delta.tool_calls.length > 0) {
      closeThinking()
      for (const tc of delta.tool_calls) {
        if (!tc || typeof tc !== 'object') continue
        const key = Number.isInteger(tc.index) ? tc.index : 0
        let rec = toolBlocks.get(key)
        if (!rec) {
          rec = { id: tc.id || newToolUseId(), name: '', blockIndex: null, started: false }
          toolBlocks.set(key, rec)
        } else if (!rec.started && tc.id) {
          rec.id = tc.id
        }
        const name = tc.function?.name
        const args = tc.function?.arguments
        if (!rec.started && typeof name === 'string' && name && !rec.name) rec.name = name
        if (!rec.started && (rec.name || (typeof args === 'string' && args.length > 0))) {
          rec.blockIndex = nextIndex++
          rec.started = true
          emit('content_block_start', {
            type: 'content_block_start',
            index: rec.blockIndex,
            content_block: { type: 'tool_use', id: rec.id, name: rec.name || '', input: {} },
          })
          openBlocks.push(rec.blockIndex)
        }
        if (rec.started && typeof args === 'string' && args.length > 0) {
          emit('content_block_delta', {
            type: 'content_block_delta',
            index: rec.blockIndex,
            delta: { type: 'input_json_delta', partial_json: args },
          })
        }
      }
    }

    if (choice.finish_reason != null && choice.finish_reason !== '') {
      stopReason = mapStopReason(choice.finish_reason)
      closeAllOpen()
    }
    return drain()
  }

  function finish() {
    if (finished) return drain()
    ensureStart()
    closeAllOpen()
    finished = true
    const usage = translateUsage(openaiUsage)
    const deltaUsage = { input_tokens: usage.input_tokens, output_tokens: usage.output_tokens }
    if (usage.cache_read_input_tokens != null) deltaUsage.cache_read_input_tokens = usage.cache_read_input_tokens
    emit('message_delta', {
      type: 'message_delta',
      delta: { stop_reason: stopReason || 'end_turn', stop_sequence: null },
      usage: deltaUsage,
    })
    emit('message_stop', { type: 'message_stop' })
    return drain()
  }

  function fail(status, message) {
    if (finished) return drain()
    ensureStart()
    finished = true
    emit('error', anthropicError(status, message))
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

/** 粗略估算 Anthropic 请求的输入 token（字符数 / 4 向上取整，至少 1） */
export function estimateTokens(body = {}) {
  const chunks = []
  const push = (v) => { if (typeof v === 'string') chunks.push(v) }
  const sys = body?.system
  if (typeof sys === 'string') push(sys)
  else if (Array.isArray(sys)) for (const b of sys) push(b?.text)

  for (const m of Array.isArray(body?.messages) ? body.messages : []) {
    const content = m?.content
    if (typeof content === 'string') {
      push(content)
      continue
    }
    if (!Array.isArray(content)) continue
    for (const b of content) {
      if (!b || typeof b !== 'object') continue
      if (b.type === 'text') push(b.text)
      else if (b.type === 'thinking') push(b.thinking)
      else if (b.type === 'tool_use') {
        push(b.name)
        try { push(JSON.stringify(b.input ?? {})) } catch { /* ignore */ }
      } else if (b.type === 'tool_result') {
        if (typeof b.content === 'string') push(b.content)
        else if (Array.isArray(b.content)) {
          for (const c of b.content) {
            if (typeof c === 'string') push(c)
            else if (c?.type === 'text') push(c.text)
          }
        }
      } else if (b.type === 'image') chunks.push('image')
    }
  }
  if (Array.isArray(body?.tools)) {
    for (const t of body.tools) {
      if (!t || typeof t !== 'object') continue
      push(t.name)
      push(t.description)
      try { push(JSON.stringify(t.input_schema ?? {})) } catch { /* ignore */ }
    }
  }
  const text = chunks.join('\n')
  return Math.max(1, Math.ceil(text.length / 4))
}
