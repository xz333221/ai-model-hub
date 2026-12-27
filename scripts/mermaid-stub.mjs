// 模型中心 /my 不渲染 mermaid 图表：
// zen-ai-chat-ui 遇到 ```mermaid 才动态 import('mermaid')，这里给打包器和运行时
// 一个空实现，让它走「图表渲染失败，已显示源码」的降级分支，
// 不把 mermaid 全家桶（d3 / dagre / cytoscape / katex，几 MB）打进 my-bundle。
export default {
  initialize() {},
  async render() { throw new Error('mermaid disabled') },
  async parse() { throw new Error('mermaid disabled') },
  detectType() { return '' },
}
