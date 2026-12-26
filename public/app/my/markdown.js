// 轻量 Markdown → HTML（先转义再替换，防 XSS）：代码块、行内代码、粗体、斜体、标题、列表、引用、链接。
export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function renderInline(escaped) {
  return escaped
    .replace(/`([^`\n]+)`/g, '<code class="md-inline">$1</code>')
    .replace(/\*\*([^\n*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(（])\*([^\n*]+)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
}

function renderText(text) {
  const lines = escapeHtml(text).split('\n')
  let html = ''
  let inList = false
  const closeList = () => { if (inList) { html += '</ul>'; inList = false } }
  for (const line of lines) {
    if (/^\s*$/.test(line)) { closeList(); continue }
    const heading = line.match(/^(#{1,4})\s+(.*)$/)
    if (heading) {
      closeList()
      const lvl = heading[1].length + 2
      html += `<h${lvl} class="md-h">${renderInline(heading[2])}</h${lvl}>`
      continue
    }
    const ul = line.match(/^\s*[-*+]\s+(.*)$/)
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/)
    if (ul || ol) {
      if (!inList) { html += '<ul class="md-list">'; inList = true }
      html += `<li>${renderInline((ul || ol)[1])}</li>`
      continue
    }
    closeList()
    const quote = line.match(/^&gt;\s?(.*)$/)
    if (quote) { html += `<blockquote class="md-quote">${renderInline(quote[1])}</blockquote>`; continue }
    html += `<p class="md-p">${renderInline(line)}</p>`
  }
  closeList()
  return html
}

export function renderMarkdown(src) {
  const text = String(src ?? '').replace(/\r\n?/g, '\n')
  const parts = []
  const re = /```([^\n`]*)\n?([\s\S]*?)(?:```|$)/g
  let last = 0
  let m
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ type: 'text', text: text.slice(last, m.index) })
    parts.push({ type: 'code', lang: m[1].trim(), code: m[2].replace(/\n$/, '') })
    last = re.lastIndex
    if (m[0].length === 0) break
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) })
  if (!parts.length) return ''
  return parts.map(p => (p.type === 'code'
    ? `<pre class="md-code"${p.lang ? ` data-lang="${escapeHtml(p.lang)}"` : ''}><code>${escapeHtml(p.code)}</code></pre>`
    : renderText(p.text))).join('')
}

export function renderPlain(text) {
  return escapeHtml(text).replace(/\n/g, '<br/>')
}
