import { computed as N, openBlock as u, createElementBlock as f, normalizeStyle as He, normalizeClass as P, Fragment as Ce, renderList as Re, ref as b, watch as we, createElementVNode as n, toDisplayString as y, unref as v, createVNode as g, withDirectives as ve, withKeys as pe, withModifiers as O, vModelText as Ee, createCommentVNode as M, createBlock as ee, createTextVNode as J, vModelDynamic as Pt, vShow as vt, Transition as Xe, withCtx as Ze, onMounted as Dt, onBeforeUnmount as qt, Teleport as Tt, nextTick as Bt } from "/vendor/vue.esm-browser.prod.js";
const Lt = {
  // Navigation / Actions
  plus: ["M12 5v14M5 12h14"],
  close: ["M18 6 6 18M6 6l12 12"],
  chevronDown: ["m6 9 6 6 6-6"],
  chevronUp: ["m18 15-6-6-6 6"],
  chevronRight: ["m9 18 6-6-6-6"],
  chevronLeft: ["m15 18-6-6 6-6"],
  grip: ["M9 6h.01", "M15 6h.01", "M9 12h.01", "M15 12h.01", "M9 18h.01", "M15 18h.01"],
  check: ["M20 6 9 17l-5-5"],
  search: ["m21 21-4.35-4.35", "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"],
  refresh: [
    "M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
    "M3 3v5h5",
    "M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16",
    "M21 21v-5h-5"
  ],
  copy: [
    "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
    "M8 8h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z"
  ],
  externalLink: [
    "M15 3h6v6",
    "M10 14 21 3",
    "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
  ],
  download: [
    "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
    "M7 10l5 5 5-5",
    "M12 15V3"
  ],
  upload: [
    "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
    "M17 8l-5-5-5 5",
    "M12 3v12"
  ],
  wallet: [
    "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1",
    "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"
  ],
  trash: [
    "M3 6h18",
    "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
    "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
  ],
  edit: [
    "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7",
    "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z"
  ],
  // AI / Model
  cpu: [
    "M18 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z",
    "M9 9h6v6H9z",
    "M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"
  ],
  zap: ["M13 2 3 14h9l-1 8 10-12h-9l1-8Z"],
  globe: [
    "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z",
    "M2 12h20",
    "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2Z"
  ],
  key: [
    "M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"
  ],
  server: [
    "M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2Z",
    "M13 5v2M13 17v2M13 11v2"
  ],
  tag: [
    "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
    "M7.5 7.5h.01"
  ],
  // Status
  checkCircle: ["M22 11.08V12a10 10 0 1 1-5.93-9.14", "M22 4 12 14.01l-3-3"],
  alertCircle: ["M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Z", "M12 8v4M12 16h.01"],
  xCircle: ["m14.5 9.5-5 5m0-5 5 5", "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Z"],
  loader: ["M21 12a9 9 0 1 1-6.219-8.56"],
  // Eye / visibility
  eye: [
    "M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z",
    "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
  ],
  eyeOff: [
    "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94",
    "M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19",
    "M1 1l22 22"
  ],
  // Settings
  settings: [
    "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z",
    "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
  ],
  // Misc
  link: [
    "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
    "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
  ],
  list: ["M3 12h.01M3 6h.01M3 18h.01M8 12h13M8 6h13M8 18h13"],
  star: ["M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z"],
  sun: [
    "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z",
    "M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
  ],
  moon: ["M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"]
}, tt = (m, E) => {
  const k = m.__vccOpts || m;
  for (const [w, c] of E)
    k[w] = c;
  return k;
}, Ut = ["width", "height", "stroke", "stroke-width"], Ot = ["d"], Ht = {
  __name: "SvgIcon",
  props: {
    name: { type: String, required: !0 },
    size: { type: [Number, String], default: 16 },
    color: { type: String, default: null },
    strokeWidth: { type: [Number, String], default: 1.75 },
    className: { type: String, default: "" },
    style: { type: [String, Object], default: null }
  },
  setup(m) {
    const E = m, k = N(() => Lt[E.name] ?? ["M12 12m-1 0a1 1 0 1 0 2 0 1 1 0 0 0-2 0"]);
    return (w, c) => (u(), f("svg", {
      width: m.size,
      height: m.size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: m.color || "currentColor",
      "stroke-width": m.strokeWidth,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      class: P(["svg-icon", m.className]),
      style: He(m.style),
      "aria-hidden": "true"
    }, [
      (u(!0), f(Ce, null, Re(k.value, (Q, i) => (u(), f("path", {
        key: i,
        d: Q
      }, null, 8, Ot))), 128))
    ], 14, Ut));
  }
}, h = /* @__PURE__ */ tt(Ht, [["__scopeId", "data-v-457c6c21"]]), $t = {
  // Field labels
  savedProvider: "复用已添加供应商",
  savedProviderPlaceholder: "选择之前添加过的供应商，自动填充接口地址与 Key",
  savedProviderFilled: "已自动填充接口地址与 API Key",
  savedProviderKeyFailed: "接口地址已填充，请手动输入 API Key",
  endpoint: "接口地址",
  endpointPlaceholder: "选择或输入接口地址",
  apiKey: "API Key",
  apiKeyPlaceholder: "输入 API Key",
  apiKeyEditPlaceholder: "留空则保持原 Key 不变",
  model: "模型",
  modelPlaceholder: "选择或输入模型",
  displayName: "显示名称",
  displayNamePlaceholder: "默认使用模型名称",
  arkUsageHint: "选填：填写火山引擎账号 AK/SK 后可查询 Agent Plan / Coding Plan 剩余额度（推理 API Key 无法查询用量）",
  accessKeyId: "AccessKey ID",
  secretAccessKey: "Secret Access Key",
  akskPlaceholder: "选填，用于查询套餐额度",
  akskEditPlaceholder: "留空则保持原值不变",
  // Validation
  errEndpointRequired: "请填写接口地址",
  errModelRequired: "请填写模型",
  // Async states
  loadingModels: "加载模型列表…",
  refreshModels: "刷新模型列表",
  noModels: "未获取到模型，可手动输入",
  testing: "测试中…",
  test: "测试",
  saving: "保存中…",
  save: "保存模型",
  saveAndUse: "保存并使用",
  saveAndUseFail: "模型已保存，但设为默认失败",
  // Result fallbacks
  okDefault: "连接成功",
  failDefault: "连接失败",
  saveFailDefault: "保存失败",
  networkError: "网络错误",
  // Actions
  cancel: "取消",
  // Saved model list
  saved: {
    title: "已保存的模型",
    add: "添加模型",
    addTitle: "添加模型",
    editTitle: "编辑模型",
    close: "关闭",
    loading: "加载中…",
    empty: "暂未配置模型",
    emptyHint: "点击「添加模型」配置第一个 AI 模型接口",
    refresh: "刷新",
    testAll: "全部检测",
    testingAll: "检测中…",
    autoSelect: "自动选择可用模型",
    autoSelectHint: "开启后定时检测，当前默认模型不可用时自动切换到可用模型",
    default: "默认",
    setDefault: "设为默认",
    edit: "编辑",
    copy: "复制配置",
    usagePage: "打开用量 / 充值页面",
    copySuffix: "副本",
    import: "导入配置",
    export: "导出配置",
    importInvalidJson: "文件内容不是有效的 JSON",
    importInvalidFormat: "文件格式不正确，缺少 models 数组",
    importFailed: "导入失败",
    importNothing: "没有导入任何模型（配置已存在或格式无效）",
    delete: "删除",
    confirmDelete: "确认删除",
    test: "测试连接",
    testing: "检测中",
    connected: "已连通",
    latencyHint: "最近一次连通性检测的响应耗时",
    connected: "已连通",
    failed: "未连通",
    untested: "未检测",
    groupAvailable: "可用模型",
    groupUnavailable: "不可用模型",
    emptyAvailable: "暂无可用模型",
    emptyUnavailable: "暂无不可用模型",
    priorityHint: "拖动排序；自动切换时优先使用排在前面的可用模型",
    dragHint: "拖动调整顺序",
    reorderFailed: "保存排序失败",
    collapse: "折叠",
    expand: "展开",
    quotaRemaining: "剩余额度",
    quotaMissingAkSk: "剩余额度：需配置 AK/SK",
    quotaFailed: "剩余额度查询失败",
    quotaWeek: "周",
    quotaMonth: "月",
    quotaTotal: "总额",
    quotaUsed: "已用",
    quotaResets: "重置",
    loadFailed: "加载失败",
    updateFailed: "操作失败",
    loadFailedHint: "无法连接到后端接口，请确认已挂载 ai-model-form 服务端中间件"
  },
  // Providers — 25 built-in
  provider: {
    openai: "OpenAI",
    anthropic: "Anthropic (Claude)",
    deepseek: "DeepSeek",
    gemini: "Google (Gemini)",
    xai: "xAI (Grok)",
    meta: "Meta (Llama)",
    nvidia: "英伟达",
    mistral: "Mistral AI",
    minimax: "MiniMax",
    moonshot: "Moonshot (Kimi)",
    zhipu: "智谱 (GLM)",
    qwen: "阿里 (Qwen)",
    "aliyun-token-plan": "阿里云百炼 Token Plan",
    "aliyun-coding-plan": "阿里云百炼 Coding Plan",
    qianfan: "百度千帆 (Baidu Qianfan)",
    cohere: "Cohere",
    groq: "Groq",
    together: "Together AI",
    openrouter: "OpenRouter",
    opencode: "OpenCode Go (订阅)",
    commandcode: "Command Code",
    "ark-agent-plan": "火山方舟 Agent Plan",
    "ark-coding-plan": "火山方舟 Coding Plan",
    ollama: "Ollama (本地)",
    agnes: "Agnes AI",
    "agnes-cn": "Agnes AI（国内版）",
    opendesign: "OpenDesign (AMR)"
  }
}, _t = {
  // Field labels
  savedProvider: "Reuse Saved Provider",
  savedProviderPlaceholder: "Pick a previously added provider to auto-fill endpoint & key",
  savedProviderFilled: "Endpoint and API Key filled in",
  savedProviderKeyFailed: "Endpoint filled in — please enter the API Key manually",
  endpoint: "Endpoint",
  endpointPlaceholder: "Select or type an endpoint URL",
  apiKey: "API Key",
  apiKeyPlaceholder: "Enter API Key",
  apiKeyEditPlaceholder: "Leave blank to keep the existing key",
  model: "Model",
  modelPlaceholder: "Select or type a model",
  displayName: "Display Name",
  displayNamePlaceholder: "Defaults to model name",
  arkUsageHint: "Optional: fill in your Volcengine account AK/SK to query Agent Plan / Coding Plan remaining quota (the inference API key cannot query usage)",
  accessKeyId: "AccessKey ID",
  secretAccessKey: "Secret Access Key",
  akskPlaceholder: "Optional, used for plan usage query",
  akskEditPlaceholder: "Leave blank to keep the existing value",
  // Validation
  errEndpointRequired: "Endpoint is required",
  errModelRequired: "Model is required",
  // Async states
  loadingModels: "Loading models…",
  refreshModels: "Refresh model list",
  noModels: "No models fetched — type one manually",
  testing: "Testing…",
  test: "Test",
  saving: "Saving…",
  save: "Save Model",
  saveAndUse: "Save & Use",
  saveAndUseFail: "Model saved, but failed to set as default",
  // Result fallbacks
  okDefault: "Connection succeeded",
  failDefault: "Connection failed",
  saveFailDefault: "Save failed",
  networkError: "Network error",
  // Actions
  cancel: "Cancel",
  // Saved model list
  saved: {
    title: "Saved Models",
    add: "Add Model",
    addTitle: "Add Model",
    editTitle: "Edit Model",
    close: "Close",
    loading: "Loading…",
    empty: "No models configured",
    emptyHint: 'Click "Add Model" to configure your first AI model endpoint',
    refresh: "Refresh",
    testAll: "Test All",
    testingAll: "Testing…",
    autoSelect: "Auto-select available model",
    autoSelectHint: "Periodically checks connectivity and switches the default when it becomes unavailable",
    default: "Default",
    setDefault: "Set as default",
    edit: "Edit",
    copy: "Duplicate config",
    usagePage: "Open usage / billing page",
    copySuffix: "copy",
    import: "Import configs",
    export: "Export configs",
    importInvalidJson: "File is not valid JSON",
    importInvalidFormat: "Invalid file format: missing models array",
    importFailed: "Import failed",
    importNothing: "No models imported (already exist or invalid)",
    delete: "Delete",
    confirmDelete: "Confirm delete",
    test: "Test connection",
    testing: "Testing",
    connected: "Connected",
    latencyHint: "Response time of the last connectivity check",
    connected: "Connected",
    failed: "Unreachable",
    untested: "Not tested",
    groupAvailable: "Available models",
    groupUnavailable: "Unavailable models",
    emptyAvailable: "No available models",
    emptyUnavailable: "No unavailable models",
    priorityHint: "Drag to set priority; auto-switch picks the first available model",
    dragHint: "Drag to reorder",
    reorderFailed: "Failed to save order",
    collapse: "Collapse",
    expand: "Expand",
    quotaRemaining: "Remaining",
    quotaMissingAkSk: "Remaining: AK/SK required",
    quotaFailed: "Failed to fetch quota",
    quotaWeek: "Week",
    quotaMonth: "Month",
    quotaTotal: "Total",
    quotaUsed: "Used",
    quotaResets: "resets",
    loadFailed: "Failed to load",
    updateFailed: "Operation failed",
    loadFailedHint: "Cannot reach the backend API. Make sure the ai-model-form server middleware is mounted."
  },
  // Providers — 25 built-in
  provider: {
    openai: "OpenAI",
    anthropic: "Anthropic (Claude)",
    deepseek: "DeepSeek",
    gemini: "Google (Gemini)",
    xai: "xAI (Grok)",
    meta: "Meta (Llama)",
    nvidia: "NVIDIA",
    mistral: "Mistral AI",
    minimax: "MiniMax",
    moonshot: "Moonshot (Kimi)",
    zhipu: "Zhipu (GLM)",
    qwen: "Alibaba (Qwen)",
    "aliyun-token-plan": "Alibaba Bailian Token Plan",
    "aliyun-coding-plan": "Alibaba Bailian Coding Plan",
    qianfan: "Baidu Qianfan",
    cohere: "Cohere",
    groq: "Groq",
    together: "Together AI",
    openrouter: "OpenRouter",
    opencode: "OpenCode Go (subscription)",
    commandcode: "Command Code",
    "ark-agent-plan": "Volcengine Ark Agent Plan",
    "ark-coding-plan": "Volcengine Ark Coding Plan",
    ollama: "Ollama (local)",
    agnes: "Agnes AI",
    "agnes-cn": "Agnes AI (China)",
    opendesign: "OpenDesign (AMR)"
  }
}, $e = {
  "zh-CN": $t,
  "en-US": _t
}, pt = Object.keys($e), qe = "zh-CN";
function _e(m) {
  return m && $e[m] ? m : qe;
}
function mt(m) {
  const E = N(() => $e[_e(m.value)] || $e[qe]);
  function k(w) {
    const c = w.split(".");
    let Q = E.value;
    for (const i of c) {
      if (Q == null) return w;
      Q = Q[i];
    }
    return Q ?? w;
  }
  return { t: k, locale: N(() => _e(m.value)) };
}
const at = [
  { id: "openai", url: "https://api.openai.com/v1", icon: "openai" },
  { id: "anthropic", url: "https://api.anthropic.com/v1", icon: "claude-color" },
  { id: "deepseek", url: "https://api.deepseek.com/v1", icon: "deepseek-color" },
  { id: "gemini", url: "https://generativelanguage.googleapis.com/v1beta/openai", icon: "gemini-color" },
  { id: "xai", url: "https://api.x.ai/v1", icon: "grok" },
  { id: "meta", url: "https://api.llama-api.com/v1", icon: "meta-color" },
  { id: "nvidia", url: "https://integrate.api.nvidia.com/v1", icon: "nvidia-color" },
  { id: "mistral", url: "https://api.mistral.ai/v1", icon: "mistral-color" },
  { id: "minimax", url: "https://api.minimaxi.com/v1", icon: "minimax-color" },
  { id: "moonshot", url: "https://api.moonshot.cn/v1", icon: "kimi-color" },
  { id: "zhipu", url: "https://open.bigmodel.cn/api/paas/v4", icon: "zhipu-color" },
  { id: "qwen", url: "https://dashscope.aliyuncs.com/compatible-mode/v1", icon: "qwen-color" },
  // 阿里云百炼 Token Plan（个人版）：订阅套餐专属数据面，Key 是 sk-sp- 开头，
  // 与上面按量计费的 dashscope 通用地址不互通，混用会 401 / 额外扣费。
  // 团队版把 host 里的 token-plan 换成自己的 WorkspaceId（{WorkspaceId}.cn-beijing.maas.aliyuncs.com），手填即可。
  { id: "aliyun-token-plan", url: "https://token-plan.cn-beijing.maas.aliyuncs.com/compatible-mode/v1", icon: "qwen-color" },
  // 阿里云百炼 Coding Plan（旧版按次套餐）：同样是 sk-sp- 专属 Key + 专属地址。
  { id: "aliyun-coding-plan", url: "https://coding.dashscope.aliyuncs.com/v1", icon: "qwen-color" },
  // 百度千帆 Token Plan：专属数据面路径（OpenAI 兼容）。@lobehub 图标包有 baidu-color。
  { id: "qianfan", url: "https://qianfan.baidubce.com/v2/tokenplan/personal", icon: "baidu-color" },
  { id: "cohere", url: "https://api.cohere.com/v2", icon: "cohere-color" },
  { id: "groq", url: "https://api.groq.com/openai/v1", icon: "groq" },
  { id: "together", url: "https://api.together.xyz/v1", icon: "together-color" },
  { id: "openrouter", url: "https://openrouter.ai/api/v1", icon: "openrouter" },
  { id: "opencode", url: "https://opencode.ai/zen/go/v1", icon: "opencode" },
  { id: "commandcode", url: "https://api.commandcode.ai/provider/v1", icon: "commandcode" },
  { id: "agnes", url: "https://apihub.agnes-ai.com/v1", icon: "agnes" },
  // Agnes AI 国内版：同一套 OpenAI 兼容接口，数据面换成 .cn 域名（国际版走上面的 apihub）
  { id: "agnes-cn", url: "https://api.agnes-ai.cn/v1", icon: "agnes-cn" },
  // OpenDesign AMR：数据面在 amr-link 子域，站点主域名是 SPA（/v1 只会回 HTML）
  { id: "opendesign", url: "https://amr-link.open-design.ai/v1", icon: "opendesign" },
  // 火山方舟订阅套餐：同一域名，套餐不同则数据面路径不同（/api/plan/v3 与 /api/coding/v3），
  // 填错会直接 404。两套套餐都只认套餐内的模型名，不是自建 Endpoint ID。
  { id: "ark-agent-plan", url: "https://ark.cn-beijing.volces.com/api/plan/v3", icon: "volcengine-color" },
  { id: "ark-coding-plan", url: "https://ark.cn-beijing.volces.com/api/coding/v3", icon: "volcengine-color" },
  { id: "ollama", url: "http://localhost:11434/v1", icon: "ollama" }
], zt = [
  "https://cdn.jsdelivr.net/npm/@lobehub/icons-static-png",
  "https://unpkg.com/@lobehub/icons-static-png",
  "https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files"
], Vt = "data:image/png;base64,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", jt = "data:image/png;base64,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", Qt = "M41 0.726562C76.5753 0.726562 82 6.15121 82 41.7266C82 77.3019 76.5753 82.7266 41 82.7266C5.42465 82.7266 0 77.3019 0 41.7266C0 6.15121 5.42465 0.726562 41 0.726562ZM40.8906 16.4258C26.9164 16.4258 15.5879 27.7543 15.5879 41.7285C15.5879 46.7757 15.5879 58.0219 15.5879 63.665C15.588 65.5281 17.091 67.0312 18.9541 67.0312H40.8906C54.8647 67.0311 66.1932 55.7026 66.1934 41.7285C66.1934 27.7544 54.8647 16.4259 40.8906 16.4258ZM40.8906 21.4863C52.0699 21.4864 61.1328 30.5492 61.1328 41.7285C61.1327 52.9078 52.0699 61.9706 40.8906 61.9707C29.7113 61.9707 20.6485 52.9078 20.6484 41.7285C20.6484 30.5491 29.7113 21.4863 40.8906 21.4863ZM32.6445 32.2549C31.9921 32.0027 31.3503 32.6469 31.5996 33.3037L39.3145 53.6045C39.6345 54.4468 40.877 54.2162 40.877 53.3145V41.6836H52.665C53.5605 41.6836 53.7908 40.4368 52.9551 40.1133L32.6445 32.2549Z";
function Yt(m) {
  const k = `<svg width="82" height="82" viewBox="0 0.726562 82 82" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="${Qt}" fill="${m === "light" ? "#26251E" : "#E8E6E1"}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(k)}`;
}
function et(m, E = "dark") {
  if (!m) return [];
  if (m === "agnes") return [Vt];
  if (m === "agnes-cn") return [jt];
  if (m === "opendesign") return [Yt(E)];
  const k = m.endsWith("-color") ? "dark" : E;
  return zt.map((w) => `${w}/${k}/${m}.png`);
}
const ze = {};
for (const m of at)
  try {
    ze[new URL(m.url).hostname.toLowerCase()] = m.icon;
  } catch {
  }
ze["127.0.0.1"] = "ollama";
ze["api.minimax.chat"] = "minimax-color";
function ft(m) {
  if (typeof m != "string" || !m.trim()) return "";
  let E = "";
  try {
    E = new URL(m.trim()).hostname.toLowerCase();
  } catch {
    return "";
  }
  return ze[E] || "";
}
function Gt(m, E = "dark") {
  return et(ft(m), E);
}
const Jt = {
  "--bg": "#0F172A",
  "--bg-surface": "#1E293B",
  "--bg-elevated": "#293548",
  "--border": "#334155",
  "--border-focus": "#3B82F6",
  "--primary": "#3B82F6",
  "--primary-hover": "#2563EB",
  "--primary-dim": "rgba(59,130,246,.12)",
  "--success": "#10B981",
  "--success-dim": "rgba(16,185,129,.12)",
  "--error": "#EF4444",
  "--error-dim": "rgba(239,68,68,.12)",
  "--warning": "#F59E0B",
  "--text": "#E2E8F0",
  "--text-dim": "#94A3B8",
  "--text-muted": "#475569",
  "--font": "'Inter', system-ui, -apple-system, sans-serif",
  "--radius": "8px",
  "--radius-lg": "12px",
  "--t": "150ms ease"
}, Wt = {
  "--bg": "#F8FAFC",
  "--bg-surface": "#FFFFFF",
  "--bg-elevated": "#F1F5F9",
  "--border": "#E2E8F0",
  "--border-focus": "#2563EB",
  "--primary": "#2563EB",
  "--primary-hover": "#1D4ED8",
  "--primary-dim": "rgba(37,99,235,.1)",
  "--success": "#059669",
  "--success-dim": "rgba(5,150,105,.1)",
  "--error": "#DC2626",
  "--error-dim": "rgba(220,38,38,.1)",
  "--warning": "#D97706",
  "--text": "#0F172A",
  "--text-dim": "#475569",
  "--text-muted": "#94A3B8",
  "--font": "'Inter', system-ui, -apple-system, sans-serif",
  "--radius": "8px",
  "--radius-lg": "12px",
  "--t": "150ms ease"
};
function ht(m) {
  return m === "light" ? Wt : Jt;
}
const Xt = {
  key: 0,
  class: "field"
}, Zt = { class: "field-label" }, ea = { class: "combo-input-row" }, ta = ["placeholder"], aa = {
  key: 0,
  class: "dropdown"
}, oa = ["onMousedown"], la = ["src", "alt", "onError"], na = { class: "item-label" }, sa = { class: "item-url" }, ia = {
  key: 0,
  class: "field-hint"
}, ra = { class: "field" }, da = { class: "field-label" }, ua = { class: "combo-input-row" }, ca = ["src", "alt"], va = ["placeholder"], pa = {
  key: 0,
  class: "dropdown"
}, ma = ["onMousedown"], fa = ["src", "alt", "onError"], ha = { class: "item-label" }, ya = { class: "item-url" }, ga = {
  key: 0,
  class: "field-error"
}, ba = { class: "field" }, ka = { class: "field-label" }, Aa = { class: "input-wrap" }, wa = ["type", "placeholder"], Ca = { class: "field" }, Ma = { class: "field-label" }, xa = { class: "combo-input-row" }, Ia = ["placeholder"], Sa = ["title", "aria-label", "disabled"], Fa = {
  key: 0,
  class: "dropdown"
}, Ea = {
  key: 0,
  class: "dropdown-loading"
}, Ra = {
  key: 1,
  class: "dropdown-loading"
}, Ka = ["onMousedown"], Na = { class: "item-label" }, Pa = {
  key: 0,
  class: "item-url"
}, Da = {
  key: 0,
  class: "field-error"
}, qa = { class: "field" }, Ta = { class: "field-label" }, Ba = { class: "input-wrap" }, La = ["placeholder"], Ua = {
  key: 1,
  class: "ark-usage"
}, Oa = { class: "ark-usage-hint" }, Ha = { class: "field" }, $a = { class: "field-label" }, _a = { class: "input-wrap" }, za = ["placeholder"], Va = { class: "field" }, ja = { class: "field-label" }, Qa = { class: "input-wrap" }, Ya = ["placeholder"], Ga = { class: "actions" }, Ja = { class: "actions-right" }, Wa = ["disabled"], Xa = ["disabled"], Za = ["disabled"], eo = {
  __name: "AddModelForm",
  props: {
    /** Base URL for the API middleware, e.g. '/api/ai-model' */
    apiBase: { type: String, default: "/api/ai-model" },
    /** Pre-fill values for editing an existing model */
    initial: { type: Object, default: null },
    /** Current theme: 'dark' | 'light' */
    theme: { type: String, default: "dark" },
    /** Saved models from SavedModelList — used to group providers & reuse their API Key. */
    savedModels: { type: Array, default: () => [] },
    /** Saved provider groups ({ endpoint, label, icon, keyCount }); falls back to savedModels. */
    savedProviders: { type: Array, default: null },
    theme: { type: String, default: "dark" },
    /**
     * UI language: 'zh-CN' | 'en-US'.
     * Falls back to 'zh-CN' for unsupported values.
     */
    locale: {
      type: String,
      default: qe,
      validator: (m) => pt.includes(m) || m == null || m === ""
    }
  },
  emits: ["save", "cancel", "test-success", "test-fail"],
  setup(m, { emit: E }) {
    const k = m, w = N(() => _e(k.locale)), { t: c } = mt(w), Q = N(() => k.initial?.id != null), i = N(() => ht(k.theme));
    function Me(r) {
      return et(r, k.theme)[0] || "";
    }
    function A(r, l) {
      const s = r.target, C = et(l, k.theme), z = Number(s.dataset.candidate || 0) + 1;
      z < C.length ? (s.dataset.candidate = String(z), s.src = C[z]) : s.style.display = "none";
    }
    const W = E, d = b({
      endpoint: k.initial?.endpoint ?? "",
      modelName: k.initial?.modelName ?? "",
      displayName: k.initial?.displayName ?? "",
      apiKey: k.initial?.apiKey ?? "",
      accessKeyId: k.initial?.accessKeyId ?? "",
      secretAccessKey: k.initial?.secretAccessKey ?? ""
    }), D = N(
      () => /volces\.com\/api\/(plan|coding)/i.test(d.value.endpoint.trim())
    ), Y = N(
      () => Q.value && k.initial?.hasAkSk ? c("akskEditPlaceholder") : c("akskPlaceholder")
    ), R = b({ endpoint: "", modelName: "" }), H = b(!1), U = b(!1), $ = b(!1), G = b(!1), x = b(null), q = b(!1), ne = b(null), se = b(""), S = b(!1), ge = b(null), T = b(""), X = b(!1), te = b([]), F = N(
      () => at.map((r) => ({ ...r, label: c(`provider.${r.id}`) }))
    ), _ = b(!1), Ke = b(null), ie = b(""), re = b(""), xe = b(!1);
    let me = 0;
    const Ne = N(() => {
      if (Array.isArray(k.savedProviders)) return k.savedProviders;
      const r = /* @__PURE__ */ new Map();
      for (const l of k.savedModels || []) {
        const s = typeof l?.endpoint == "string" ? l.endpoint.trim().replace(/\/+$/, "") : "";
        if (!s) continue;
        const C = F.value.find((V) => V.url === s), z = r.get(s) || {
          endpoint: s,
          label: C?.label || s,
          icon: C?.icon || "",
          keyCount: 0,
          models: []
        };
        z.keyCount += 1, typeof l.modelName == "string" && l.modelName && z.models.push(l.modelName), r.set(s, z);
      }
      return Array.from(r.values());
    }), Pe = N(() => {
      const r = ie.value.trim().toLowerCase();
      return r ? Ne.value.filter(
        (l) => l.label.toLowerCase().includes(r) || l.endpoint.toLowerCase().includes(r)
      ) : Ne.value;
    }), K = N(
      () => Ne.value.find((r) => r.endpoint === d.value.endpoint.trim().replace(/\/+$/, ""))
    );
    function be() {
      _.value = !_.value, _.value && Ke.value?.focus();
    }
    function Te() {
      setTimeout(() => {
        _.value = !1;
      }, 150);
    }
    async function De(r) {
      if (!r) return;
      ie.value = r.label, _.value = !1, re.value = "", d.value.endpoint = r.endpoint, se.value = r.endpoint, R.value.endpoint = "", le(r.endpoint);
      const l = ++me;
      xe.value = !0;
      try {
        const s = await fetch(
          `${k.apiBase}/provider-credential?endpoint=${encodeURIComponent(r.endpoint)}`
        );
        if (!s.ok) {
          re.value = c("savedProviderKeyFailed");
          return;
        }
        const C = await s.json();
        if (l !== me) return;
        C?.apiKey && (d.value.apiKey = C.apiKey, re.value = c("savedProviderFilled")), C?.accessKeyId && (d.value.accessKeyId = C.accessKeyId), C?.secretAccessKey && (d.value.secretAccessKey = C.secretAccessKey);
      } catch {
        l === me && (re.value = c("savedProviderKeyFailed"));
      } finally {
        l === me && (xe.value = !1);
      }
    }
    const Ie = N(() => F.value.find((r) => r.url === d.value.endpoint)), fe = N(() => {
      const r = F.value, l = se.value.toLowerCase();
      return l ? r.filter(
        (s) => s.label.toLowerCase().includes(l) || s.url.toLowerCase().includes(l)
      ) : r;
    });
    function Ve() {
      se.value = d.value.endpoint, q.value = !0, x.value = null;
    }
    function ae() {
      q.value = !q.value, q.value && ne.value?.focus();
    }
    function de(r) {
      r && (d.value.endpoint = r.url, se.value = r.url, q.value = !1, R.value.endpoint = "", x.value = null, le(r.url));
    }
    function Se() {
      setTimeout(() => {
        q.value = !1;
      }, 150);
    }
    const ue = N(() => {
      const r = T.value.toLowerCase();
      return r ? te.value.filter(
        (l) => l.id.toLowerCase().includes(r) || (l.desc || "").toLowerCase().includes(r)
      ) : te.value;
    });
    function ke() {
      T.value = d.value.modelName, S.value = !0, x.value = null;
    }
    function je() {
      S.value = !S.value, S.value && (ge.value?.focus(), !te.value.length && d.value.endpoint && le(d.value.endpoint));
    }
    function Be(r) {
      r && (d.value.modelName = r.id, T.value = r.id, S.value = !1, R.value.modelName = "", x.value = null);
    }
    function Qe() {
      S.value = !0, !te.value.length && d.value.endpoint && le(d.value.endpoint);
    }
    function Ye() {
      setTimeout(() => {
        S.value = !1;
      }, 150);
    }
    function Ge() {
      const r = d.value.endpoint.trim();
      !r || X.value || (T.value = "", S.value = !0, le(r));
    }
    let Fe = 0;
    async function le(r) {
      if (!r) return;
      const l = ++Fe;
      X.value = !0;
      try {
        const s = {}, C = d.value.apiKey.trim();
        C && (s["x-api-key"] = C);
        const z = await fetch(
          `${k.apiBase}/models?endpoint=${encodeURIComponent(r)}`,
          { headers: s }
        );
        if (z.ok) {
          const V = await z.json();
          if (l !== Fe) return;
          te.value = (V.models || []).map(
            (ye) => typeof ye == "string" ? { id: ye } : ye
          );
        }
      } catch {
      } finally {
        l === Fe && (X.value = !1);
      }
    }
    we(() => k.initial, (r) => {
      d.value = {
        endpoint: r?.endpoint ?? "",
        modelName: r?.modelName ?? "",
        displayName: r?.displayName ?? "",
        apiKey: r?.apiKey ?? "",
        accessKeyId: r?.accessKeyId ?? "",
        secretAccessKey: r?.secretAccessKey ?? ""
      }, R.value = { endpoint: "", modelName: "" }, x.value = null, se.value = "", T.value = "", ie.value = "", re.value = "", me += 1, xe.value = !1, se.value = "", T.value = "", te.value = [], Fe += 1, X.value = !1;
    }), we(() => d.value.apiKey, (r, l) => {
      const s = l && l.trim().length > 0, C = r && r.trim().length > 0;
      s !== C && d.value.endpoint && le(d.value.endpoint);
    });
    function ce() {
      R.value = { endpoint: "", modelName: "" };
      let r = !0;
      return d.value.endpoint.trim() || (R.value.endpoint = c("errEndpointRequired"), r = !1), d.value.modelName.trim() || (R.value.modelName = c("errModelRequired"), r = !1), r;
    }
    async function he() {
      if (ce()) {
        G.value = !0, x.value = null;
        try {
          const r = await fetch(`${k.apiBase}/test`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: k.initial?.id ?? void 0,
              endpoint: d.value.endpoint,
              modelName: d.value.modelName,
              apiKey: d.value.apiKey
            })
          }), l = await r.json();
          r.ok && l.ok ? (x.value = { ok: !0, message: l.message || c("okDefault") }, W("test-success", l)) : (x.value = { ok: !1, message: l.message || c("failDefault") }, W("test-fail", l));
        } catch (r) {
          x.value = { ok: !1, message: `${c("networkError")}: ${r.message}` }, W("test-fail", { message: r.message });
        } finally {
          G.value = !1;
        }
      }
    }
    async function Ae(r = !1) {
      if (ce()) {
        r ? $.value = !0 : U.value = !0;
        try {
          const l = {
            endpoint: d.value.endpoint.trim(),
            modelName: d.value.modelName.trim(),
            displayName: d.value.displayName.trim() || d.value.modelName.trim(),
            apiKey: d.value.apiKey
          };
          D.value && (l.accessKeyId = d.value.accessKeyId.trim(), l.secretAccessKey = d.value.secretAccessKey.trim());
          const s = k.initial?.id, C = await fetch(
            s != null ? `${k.apiBase}/models/${s}` : `${k.apiBase}/models`,
            {
              method: s != null ? "PUT" : "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(l)
            }
          ), z = await C.json();
          if (!C.ok) {
            x.value = { ok: !1, message: z.message || c("saveFailDefault") };
            return;
          }
          const V = z.id ?? s;
          if (r && V != null && !(await fetch(`${k.apiBase}/models/${V}/default`, { method: "POST" })).ok) {
            x.value = { ok: !1, message: c("saveAndUseFail") }, W("save", { ...l, id: V });
            return;
          }
          W("save", { ...l, id: V, ...r ? { isDefault: !0 } : {} });
        } catch (l) {
          x.value = { ok: !1, message: `${c("networkError")}: ${l.message}` };
        } finally {
          U.value = !1, $.value = !1;
        }
      }
    }
    return we(() => [d.value.endpoint, d.value.modelName, d.value.apiKey], () => {
      x.value = null;
    }), (r, l) => (u(), f("div", {
      class: "form-wrap",
      style: He(i.value)
    }, [
      !Q.value && m.savedProviders.length ? (u(), f("div", Xt, [
        n("label", Zt, y(v(c)("savedProvider")), 1),
        n("div", {
          class: P(["combobox", { open: _.value }])
        }, [
          n("div", ea, [
            g(h, {
              name: "server",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ve(n("input", {
              ref_key: "providerInputRef",
              ref: Ke,
              "onUpdate:modelValue": l[0] || (l[0] = (s) => ie.value = s),
              class: "combo-input",
              placeholder: v(c)("savedProviderPlaceholder"),
              autocomplete: "off",
              onFocus: l[1] || (l[1] = (s) => _.value = !0),
              onBlur: Te,
              onInput: l[2] || (l[2] = (s) => _.value = !0),
              onKeydown: [
                l[3] || (l[3] = pe(O((s) => De(Pe.value[0]), ["prevent"]), ["enter"])),
                l[4] || (l[4] = pe(O((s) => _.value = !1, ["stop"]), ["escape"])),
                l[5] || (l[5] = pe((s) => _.value = !1, ["tab"]))
              ]
            }, null, 40, ta), [
              [Ee, ie.value]
            ]),
            ie.value ? (u(), f("button", {
              key: 0,
              type: "button",
              class: "combo-clear",
              tabindex: "-1",
              onMousedown: l[6] || (l[6] = O((s) => {
                ie.value = "", _.value = !1;
              }, ["prevent"]))
            }, [
              g(h, {
                name: "close",
                size: 12,
                color: "var(--text-dim)"
              })
            ], 32)) : M("", !0),
            n("button", {
              type: "button",
              class: "combo-arrow",
              tabindex: "-1",
              onMousedown: O(be, ["prevent"])
            }, [
              g(h, {
                name: _.value ? "chevronUp" : "chevronDown",
                size: 14,
                color: "var(--text-dim)"
              }, null, 8, ["name"])
            ], 32)
          ]),
          _.value && Pe.value.length ? (u(), f("div", aa, [
            (u(!0), f(Ce, null, Re(Pe.value, (s) => (u(), f("button", {
              key: s.endpoint,
              type: "button",
              class: P(["dropdown-item has-logo", { active: K.value?.endpoint === s.endpoint }]),
              onMousedown: O((C) => De(s), ["prevent"])
            }, [
              s.icon ? (u(), f("img", {
                key: 0,
                class: "item-logo",
                src: Me(s.icon),
                alt: s.label,
                width: "16",
                height: "16",
                onError: (C) => A(C, s.icon)
              }, null, 40, la)) : M("", !0),
              n("span", na, y(s.label), 1),
              n("span", sa, y(s.endpoint), 1),
              K.value?.endpoint === s.endpoint ? (u(), ee(h, {
                key: 1,
                name: "check",
                size: 13,
                color: "var(--primary)",
                class: "item-check"
              })) : M("", !0)
            ], 42, oa))), 128))
          ])) : M("", !0)
        ], 2),
        re.value ? (u(), f("span", ia, y(re.value), 1)) : M("", !0)
      ])) : M("", !0),
      n("div", ra, [
        n("label", da, [
          J(y(v(c)("endpoint")) + " ", 1),
          l[29] || (l[29] = n("span", { class: "required" }, "*", -1))
        ]),
        n("div", {
          class: P(["combobox", { open: q.value, error: R.value.endpoint }])
        }, [
          n("div", ua, [
            Ie.value ? (u(), f("img", {
              key: 0,
              class: "field-icon provider-logo",
              src: Me(Ie.value.icon),
              alt: Ie.value.label,
              width: "16",
              height: "16",
              onError: l[7] || (l[7] = (s) => A(s, Ie.value.icon))
            }, null, 40, ca)) : (u(), ee(h, {
              key: 1,
              name: "globe",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            })),
            ve(n("input", {
              ref_key: "endpointInputRef",
              ref: ne,
              "onUpdate:modelValue": l[8] || (l[8] = (s) => d.value.endpoint = s),
              class: "combo-input",
              placeholder: v(c)("endpointPlaceholder"),
              autocomplete: "off",
              onFocus: l[9] || (l[9] = (s) => q.value = !0),
              onBlur: Se,
              onInput: Ve,
              onKeydown: [
                l[10] || (l[10] = pe(O((s) => de(fe.value[0]), ["prevent"]), ["enter"])),
                l[11] || (l[11] = pe(O((s) => q.value = !1, ["stop"]), ["escape"])),
                l[12] || (l[12] = pe((s) => q.value = !1, ["tab"]))
              ]
            }, null, 40, va), [
              [Ee, d.value.endpoint]
            ]),
            d.value.endpoint ? (u(), f("button", {
              key: 2,
              type: "button",
              class: "combo-clear",
              tabindex: "-1",
              onMousedown: l[13] || (l[13] = O((s) => {
                d.value.endpoint = "", q.value = !1;
              }, ["prevent"]))
            }, [
              g(h, {
                name: "close",
                size: 12,
                color: "var(--text-dim)"
              })
            ], 32)) : M("", !0),
            n("button", {
              type: "button",
              class: "combo-arrow",
              tabindex: "-1",
              onMousedown: O(ae, ["prevent"])
            }, [
              g(h, {
                name: q.value ? "chevronUp" : "chevronDown",
                size: 14,
                color: "var(--text-dim)"
              }, null, 8, ["name"])
            ], 32)
          ]),
          q.value && fe.value.length ? (u(), f("div", pa, [
            (u(!0), f(Ce, null, Re(fe.value, (s) => (u(), f("button", {
              key: s.url,
              type: "button",
              class: P(["dropdown-item has-logo", { active: d.value.endpoint === s.url }]),
              onMousedown: O((C) => de(s), ["prevent"])
            }, [
              n("img", {
                class: "item-logo",
                src: Me(s.icon),
                alt: s.label,
                width: "16",
                height: "16",
                onError: (C) => A(C, s.icon)
              }, null, 40, fa),
              n("span", ha, y(s.label), 1),
              n("span", ya, y(s.url), 1),
              d.value.endpoint === s.url ? (u(), ee(h, {
                key: 0,
                name: "check",
                size: 13,
                color: "var(--primary)",
                class: "item-check"
              })) : M("", !0)
            ], 42, ma))), 128))
          ])) : M("", !0)
        ], 2),
        R.value.endpoint ? (u(), f("span", ga, [
          g(h, {
            name: "alertCircle",
            size: 12,
            color: "var(--error)"
          }),
          J(" " + y(R.value.endpoint), 1)
        ])) : M("", !0)
      ]),
      n("div", ba, [
        n("label", ka, y(v(c)("apiKey")), 1),
        n("div", Aa, [
          g(h, {
            name: "key",
            size: 15,
            color: "var(--text-dim)",
            class: "field-icon"
          }),
          ve(n("input", {
            "onUpdate:modelValue": l[14] || (l[14] = (s) => d.value.apiKey = s),
            type: H.value ? "text" : "password",
            class: "text-input has-two-right",
            placeholder: Q.value ? v(c)("apiKeyEditPlaceholder") : v(c)("apiKeyPlaceholder"),
            autocomplete: "new-password",
            spellcheck: "false"
          }, null, 8, wa), [
            [Pt, d.value.apiKey]
          ]),
          ve(n("button", {
            type: "button",
            class: "eye-btn",
            style: { right: "34px" },
            tabindex: "-1",
            onClick: l[15] || (l[15] = (s) => d.value.apiKey = "")
          }, [
            g(h, {
              name: "close",
              size: 12,
              color: "var(--text-dim)"
            })
          ], 512), [
            [vt, d.value.apiKey]
          ]),
          n("button", {
            type: "button",
            class: "eye-btn",
            tabindex: "-1",
            onClick: l[16] || (l[16] = (s) => H.value = !H.value)
          }, [
            g(h, {
              name: H.value ? "eyeOff" : "eye",
              size: 15,
              color: "var(--text-dim)"
            }, null, 8, ["name"])
          ])
        ])
      ]),
      n("div", Ca, [
        n("label", Ma, [
          J(y(v(c)("model")) + " ", 1),
          l[30] || (l[30] = n("span", { class: "required" }, "*", -1))
        ]),
        n("div", {
          class: P(["combobox", { open: S.value, error: R.value.modelName }])
        }, [
          n("div", xa, [
            g(h, {
              name: "cpu",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ve(n("input", {
              ref_key: "modelInputRef",
              ref: ge,
              "onUpdate:modelValue": l[17] || (l[17] = (s) => d.value.modelName = s),
              class: "combo-input",
              placeholder: v(c)("modelPlaceholder"),
              autocomplete: "off",
              onFocus: Qe,
              onBlur: Ye,
              onInput: ke,
              onKeydown: [
                l[18] || (l[18] = pe(O((s) => Be(ue.value[0]), ["prevent"]), ["enter"])),
                l[19] || (l[19] = pe(O((s) => S.value = !1, ["stop"]), ["escape"])),
                l[20] || (l[20] = pe((s) => S.value = !1, ["tab"]))
              ]
            }, null, 40, Ia), [
              [Ee, d.value.modelName]
            ]),
            d.value.modelName ? (u(), f("button", {
              key: 0,
              type: "button",
              class: "combo-clear",
              tabindex: "-1",
              onMousedown: l[21] || (l[21] = O((s) => {
                d.value.modelName = "", S.value = !1;
              }, ["prevent"]))
            }, [
              g(h, {
                name: "close",
                size: 12,
                color: "var(--text-dim)"
              })
            ], 32)) : M("", !0),
            d.value.endpoint ? (u(), f("button", {
              key: 1,
              type: "button",
              class: "combo-icon-btn",
              title: v(c)("refreshModels"),
              "aria-label": v(c)("refreshModels"),
              tabindex: "-1",
              disabled: X.value,
              onMousedown: O(Ge, ["prevent"])
            }, [
              g(h, {
                name: "refresh",
                size: 13,
                color: "var(--text-dim)",
                class: P({ spin: X.value })
              }, null, 8, ["class"])
            ], 40, Sa)) : M("", !0),
            n("button", {
              type: "button",
              class: "combo-arrow",
              tabindex: "-1",
              onMousedown: O(je, ["prevent"])
            }, [
              g(h, {
                name: S.value ? "chevronUp" : "chevronDown",
                size: 14,
                color: "var(--text-dim)"
              }, null, 8, ["name"])
            ], 32)
          ]),
          S.value && (ue.value.length || X.value || d.value.endpoint && !te.value.length) ? (u(), f("div", Fa, [
            X.value ? (u(), f("div", Ea, [
              g(h, {
                name: "loader",
                size: 14,
                color: "var(--text-dim)",
                class: "spin"
              }),
              n("span", null, y(v(c)("loadingModels")), 1)
            ])) : ue.value.length ? (u(!0), f(Ce, { key: 2 }, Re(ue.value, (s) => (u(), f("button", {
              key: s.id,
              type: "button",
              class: P(["dropdown-item", { active: d.value.modelName === s.id }]),
              onMousedown: O((C) => Be(s), ["prevent"])
            }, [
              n("span", Na, y(s.id), 1),
              s.desc ? (u(), f("span", Pa, y(s.desc), 1)) : M("", !0),
              d.value.modelName === s.id ? (u(), ee(h, {
                key: 1,
                name: "check",
                size: 13,
                color: "var(--primary)",
                class: "item-check"
              })) : M("", !0)
            ], 42, Ka))), 128)) : (u(), f("div", Ra, [
              n("span", null, y(v(c)("noModels")), 1)
            ]))
          ])) : M("", !0)
        ], 2),
        R.value.modelName ? (u(), f("span", Da, [
          g(h, {
            name: "alertCircle",
            size: 12,
            color: "var(--error)"
          }),
          J(" " + y(R.value.modelName), 1)
        ])) : M("", !0)
      ]),
      n("div", qa, [
        n("label", Ta, y(v(c)("displayName")), 1),
        n("div", Ba, [
          g(h, {
            name: "tag",
            size: 15,
            color: "var(--text-dim)",
            class: "field-icon"
          }),
          ve(n("input", {
            "onUpdate:modelValue": l[22] || (l[22] = (s) => d.value.displayName = s),
            class: "text-input",
            placeholder: v(c)("displayNamePlaceholder"),
            autocomplete: "off"
          }, null, 8, La), [
            [Ee, d.value.displayName]
          ]),
          ve(n("button", {
            type: "button",
            class: "eye-btn",
            tabindex: "-1",
            onClick: l[23] || (l[23] = (s) => d.value.displayName = "")
          }, [
            g(h, {
              name: "close",
              size: 12,
              color: "var(--text-dim)"
            })
          ], 512), [
            [vt, d.value.displayName]
          ])
        ])
      ]),
      D.value ? (u(), f("div", Ua, [
        n("p", Oa, y(v(c)("arkUsageHint")), 1),
        n("div", Ha, [
          n("label", $a, y(v(c)("accessKeyId")), 1),
          n("div", _a, [
            g(h, {
              name: "key",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ve(n("input", {
              "onUpdate:modelValue": l[24] || (l[24] = (s) => d.value.accessKeyId = s),
              class: "text-input",
              placeholder: Y.value,
              autocomplete: "off",
              spellcheck: "false"
            }, null, 8, za), [
              [Ee, d.value.accessKeyId]
            ])
          ])
        ]),
        n("div", Va, [
          n("label", ja, y(v(c)("secretAccessKey")), 1),
          n("div", Qa, [
            g(h, {
              name: "key",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ve(n("input", {
              "onUpdate:modelValue": l[25] || (l[25] = (s) => d.value.secretAccessKey = s),
              type: "password",
              class: "text-input",
              placeholder: Y.value,
              autocomplete: "new-password",
              spellcheck: "false"
            }, null, 8, Ya), [
              [Ee, d.value.secretAccessKey]
            ])
          ])
        ])
      ])) : M("", !0),
      g(Xe, { name: "banner" }, {
        default: Ze(() => [
          x.value ? (u(), f("div", {
            key: 0,
            class: P(["test-banner", x.value.ok ? "ok" : "fail"])
          }, [
            g(h, {
              name: x.value.ok ? "checkCircle" : "xCircle",
              size: 15,
              color: x.value.ok ? "var(--success)" : "var(--error)"
            }, null, 8, ["name", "color"]),
            n("span", null, y(x.value.message), 1)
          ], 2)) : M("", !0)
        ]),
        _: 1
      }),
      n("div", Ga, [
        n("button", {
          type: "button",
          class: "btn btn-ghost",
          onClick: l[26] || (l[26] = (s) => W("cancel"))
        }, y(v(c)("cancel")), 1),
        n("div", Ja, [
          n("button", {
            type: "button",
            class: "btn btn-outline",
            disabled: G.value,
            onClick: he
          }, [
            G.value ? (u(), ee(h, {
              key: 0,
              name: "loader",
              size: 14,
              color: "currentColor",
              class: "spin"
            })) : (u(), ee(h, {
              key: 1,
              name: "zap",
              size: 14,
              color: "currentColor"
            })),
            J(" " + y(G.value ? v(c)("testing") : v(c)("test")), 1)
          ], 8, Wa),
          Q.value ? M("", !0) : (u(), f("button", {
            key: 0,
            type: "button",
            class: "btn btn-outline",
            disabled: U.value || $.value,
            onClick: l[27] || (l[27] = (s) => Ae(!0))
          }, [
            $.value ? (u(), ee(h, {
              key: 0,
              name: "loader",
              size: 14,
              color: "currentColor",
              class: "spin"
            })) : (u(), ee(h, {
              key: 1,
              name: "star",
              size: 14,
              color: "currentColor"
            })),
            J(" " + y($.value ? v(c)("saving") : v(c)("saveAndUse")), 1)
          ], 8, Xa)),
          n("button", {
            type: "button",
            class: "btn btn-primary",
            disabled: U.value || $.value,
            onClick: l[28] || (l[28] = (s) => Ae(!1))
          }, [
            U.value ? (u(), ee(h, {
              key: 0,
              name: "loader",
              size: 14,
              color: "currentColor",
              class: "spin"
            })) : (u(), ee(h, {
              key: 1,
              name: "check",
              size: 14,
              color: "currentColor"
            })),
            J(" " + y(U.value ? v(c)("saving") : v(c)("save")), 1)
          ], 8, Za)
        ])
      ])
    ], 4));
  }
}, to = /* @__PURE__ */ tt(eo, [["__scopeId", "data-v-c63b8943"]]), ao = [
  { test: /token-plan\..*\.maas\.aliyuncs\.com/i, url: "https://bailian.console.aliyun.com/cn-beijing/subscription/token-plan/personal" },
  { test: /coding\.dashscope\.aliyuncs\.com/i, url: "https://bailian.console.aliyun.com/cn-beijing/subscription/coding-plan" },
  { test: /dashscope\.aliyuncs\.com/i, url: "https://bailian.console.aliyun.com/" },
  { test: /ark\.cn-beijing\.volces\.com/i, url: "https://console.volcengine.com/ark" },
  { test: /qianfan\.baidubce\.com/i, url: "https://console.bce.baidu.com/qianfan/overview" },
  { test: /open\.bigmodel\.cn/i, url: "https://open.bigmodel.cn/usercenter/overview" },
  { test: /api\.deepseek\.com/i, url: "https://platform.deepseek.com/usage" },
  { test: /api\.moonshot\.cn/i, url: "https://platform.moonshot.cn/console/info" },
  { test: /api\.minimaxi?\.com|api\.minimax\.chat/i, url: "https://platform.minimaxi.com/user-center/basic-information" },
  { test: /api\.anthropic\.com/i, url: "https://console.anthropic.com/settings/billing" },
  { test: /api\.openai\.com/i, url: "https://platform.openai.com/usage" },
  { test: /generativelanguage\.googleapis\.com/i, url: "https://aistudio.google.com/app/apikey" },
  { test: /api\.x\.ai/i, url: "https://console.x.ai/" },
  { test: /api\.mistral\.ai/i, url: "https://console.mistral.ai/" },
  { test: /api\.groq\.com/i, url: "https://console.groq.com/" },
  { test: /api\.together\.xyz/i, url: "https://api.together.ai/settings/billing" },
  { test: /api\.cohere\.com/i, url: "https://dashboard.cohere.com/" },
  { test: /openrouter\.ai/i, url: "https://openrouter.ai/settings/credits" },
  { test: /integrate\.api\.nvidia\.com/i, url: "https://build.nvidia.com/" },
  { test: /apihub\.agnes-ai\.com|api\.agnes-ai\.cn/i, url: "https://www.agnes-ai.com/" },
  { test: /amr-link\.open-design\.ai/i, url: "https://open-design.ai/" },
  { test: /opencode\.ai/i, url: "https://opencode.ai/" },
  { test: /api\.commandcode\.ai/i, url: "https://commandcode.ai/" }
];
function oo(m) {
  const E = typeof m == "string" ? m.trim() : "";
  if (!E) return "";
  let k = "";
  try {
    k = new URL(E).hostname.toLowerCase();
  } catch {
    return "";
  }
  const w = ao.find((c) => c.test.test(k));
  return w ? w.url : "";
}
const lo = { class: "list-head" }, no = { class: "list-title" }, so = {
  key: 0,
  class: "count-pill"
}, io = { class: "head-actions" }, ro = ["aria-checked", "title"], uo = ["disabled"], co = ["disabled"], vo = ["title", "aria-label", "disabled"], po = ["title", "aria-label", "disabled"], mo = {
  key: 0,
  class: "error-banner"
}, fo = { class: "error-body" }, ho = {
  key: 0,
  class: "error-hint"
}, yo = {
  key: 0,
  class: "list-empty"
}, go = { class: "empty-title" }, bo = {
  key: 1,
  class: "list-empty"
}, ko = { class: "empty-icon" }, Ao = { class: "empty-title" }, wo = { class: "empty-desc" }, Co = ["aria-expanded", "title", "onClick"], Mo = { class: "group-title" }, xo = { class: "count-pill" }, Io = { class: "group-hint" }, So = {
  key: 0,
  class: "group-empty"
}, Fo = {
  key: 1,
  class: "model-list"
}, Eo = ["onDragover", "onDrop"], Ro = ["title", "aria-label", "onDragstart"], Ko = { class: "model-logo-box" }, No = ["src", "onError"], Po = {
  key: 1,
  class: "model-logo-fallback",
  "aria-hidden": "true"
}, Do = { class: "model-info" }, qo = { class: "model-name-row" }, To = ["title"], Bo = {
  key: 0,
  class: "default-badge"
}, Lo = ["title"], Uo = {
  key: 1,
  class: "status-dot"
}, Oo = ["title"], Ho = { class: "model-meta" }, $o = ["title"], _o = ["title"], zo = {
  key: 0,
  class: "model-key"
}, Vo = ["title"], jo = ["title"], Qo = { class: "model-actions" }, Yo = ["title", "aria-label", "disabled", "onClick"], Go = ["title", "aria-label", "disabled", "onClick"], Jo = ["title", "aria-label", "onClick"], Wo = ["title", "aria-label", "disabled", "onClick"], Xo = ["href", "title", "aria-label"], Zo = ["onClick"], el = ["title", "aria-label", "onClick"], tl = ["aria-label"], al = { class: "modal-head" }, ol = { class: "modal-title" }, ll = ["title", "aria-label"], nl = { class: "modal-body" }, sl = {
  __name: "SavedModelList",
  props: {
    /** Base URL for the API middleware, e.g. '/api/ai-model' */
    apiBase: { type: String, default: "/api/ai-model" },
    /** Current theme: 'dark' | 'light' */
    theme: { type: String, default: "dark" },
    /** UI language: 'zh-CN' | 'en-US' */
    locale: {
      type: String,
      default: qe,
      validator: (m) => pt.includes(m) || m == null || m === ""
    },
    /** Auto-test connectivity after loading and saving */
    autoTest: { type: Boolean, default: !0 },
    /** Polling interval (ms) for the auto-select switch; 0 disables polling */
    checkInterval: { type: Number, default: 6e4 }
  },
  emits: ["save", "delete", "copy", "import", "export", "set-default", "auto-switch", "test-success", "test-fail", "reorder"],
  setup(m, { expose: E, emit: k }) {
    const w = m, c = k, Q = N(() => _e(w.locale)), { t: i } = mt(Q), Me = N(() => ht(w.theme)), A = b([]), W = b(!1), d = b(!1), D = b(""), Y = b(""), R = b({}), H = b({}), U = b({}), $ = b({}), G = b(null), x = b(null), q = b(!1), ne = b(!1), se = b(null), S = b(null);
    let ge = null;
    const T = b(!1);
    let X = null, te = !1;
    const F = b(void 0), _ = b(null), Ke = N(
      () => F.value === null ? i("saved.addTitle") : i("saved.editTitle")
    ), ie = N(() => {
      const e = /* @__PURE__ */ new Map();
      for (const a of A.value || []) {
        const t = typeof a?.endpoint == "string" ? a.endpoint.trim().replace(/\/+$/, "") : "";
        if (!t) continue;
        const o = at.find((I) => I.url === t), p = e.get(t) || {
          endpoint: t,
          label: o ? i(`provider.${o.id}`) : t,
          icon: o?.icon || ft(t) || "",
          models: []
        };
        typeof a.modelName == "string" && a.modelName && p.models.push(a.modelName), e.set(t, p);
      }
      return Array.from(e.values());
    }), re = N(() => {
      if (F.value === null || F.value === void 0) return null;
      const e = A.value.find((a) => a.id === F.value);
      return e ? {
        id: e.id,
        endpoint: e.endpoint,
        modelName: e.modelName,
        displayName: e.displayName,
        apiKey: "",
        hasAkSk: !!e.hasAkSk
      } : null;
    });
    function xe(e) {
      return oo(e?.endpoint);
    }
    function me(e) {
      return Gt(e.endpoint, w.theme)[$.value[e.id] || 0] || "";
    }
    function Ne(e) {
      $.value = { ...$.value, [e.id]: ($.value[e.id] || 0) + 1 };
    }
    function Pe(e) {
      const a = (e.displayName || e.modelName || "").trim();
      return a ? a.charAt(0).toUpperCase() : "?";
    }
    function K(e) {
      return R.value[e] || { state: "untested", message: "" };
    }
    function be(e, a) {
      R.value = { ...R.value, [e]: a };
    }
    function Te(e) {
      const a = K(e).latencyMs;
      return typeof a != "number" || !Number.isFinite(a) || a < 0 ? "" : a >= 1e3 ? `${(a / 1e3).toFixed(1)}s` : `${Math.round(a)}ms`;
    }
    function De(e) {
      const a = K(e).state;
      return i(a === "ok" ? "saved.connected" : a === "fail" ? "saved.failed" : a === "testing" ? "saved.testing" : "saved.untested");
    }
    function Ie(e) {
      return K(e).message || De(e);
    }
    function fe(e) {
      const a = K(e.id).state;
      return a === "ok" ? !0 : a === "testing" ? H.value[e.id] === "ok" : !1;
    }
    const Ve = N(() => [
      {
        key: "available",
        title: i("saved.groupAvailable"),
        hint: i("saved.priorityHint"),
        empty: i("saved.emptyAvailable"),
        models: A.value.filter(fe)
      },
      {
        key: "unavailable",
        title: i("saved.groupUnavailable"),
        hint: i("saved.dragHint"),
        empty: i("saved.emptyUnavailable"),
        models: A.value.filter((e) => !fe(e))
      }
    ]), ae = b(null), de = b(null), Se = b(!1), ue = b({ available: !1, unavailable: !0 });
    function ke(e) {
      return !!ue.value[e];
    }
    function je(e) {
      ue.value = { ...ue.value, [e]: !ue.value[e] };
    }
    function Be(e, a, t) {
      if (Se.value) {
        t.preventDefault();
        return;
      }
      ae.value = { id: e.id, group: a }, de.value = null;
      try {
        t.dataTransfer.effectAllowed = "move", t.dataTransfer.setData("text/plain", String(e.id));
        const o = t.currentTarget?.closest?.(".model-card");
        o && t.dataTransfer.setDragImage(o, 24, 24);
      } catch {
      }
    }
    function Qe(e, a, t) {
      const o = ae.value;
      if (!(!o || o.group !== a)) {
        t.preventDefault();
        try {
          t.dataTransfer.dropEffect = "move";
        } catch {
        }
        de.value !== e.id && (de.value = e.id);
      }
    }
    function Ye() {
      ae.value = null, de.value = null;
    }
    function Ge(e, a, t) {
      t.preventDefault();
      const o = ae.value;
      ae.value = null, de.value = null, !(!o || o.group !== a || o.id === e.id) && Fe(a, o.id, e.id);
    }
    async function Fe(e, a, t) {
      if (Se.value) return;
      const o = A.value, p = o.filter((L) => e === "available" ? fe(L) : !fe(L)).map((L) => L.id), I = p.indexOf(a), j = p.indexOf(t);
      if (I < 0 || j < 0 || I === j) return;
      const Z = p.slice();
      Z.splice(I, 1);
      const B = Z.indexOf(t);
      Z.splice(I < j ? B + 1 : B, 0, a);
      const oe = new Set(p);
      let Ft = 0;
      const We = o.map((L) => oe.has(L.id) ? Z[Ft++] : L.id), Et = o.slice(), Rt = new Map(o.map((L) => [L.id, L])), Kt = We.map((L) => Rt.get(L)).filter(Boolean);
      A.value = Kt, D.value = "", Y.value = "", Se.value = !0;
      try {
        const L = await fetch(`${w.apiBase}/models/reorder`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: We })
        });
        if (!L.ok) {
          const Nt = await L.json().catch(() => ({}));
          throw new Error(Nt.message || `HTTP ${L.status}`);
        }
        c("reorder", { ids: We });
      } catch (L) {
        A.value = Et, D.value = `${i("saved.reorderFailed")}: ${L.message}`, Y.value = "";
      } finally {
        Se.value = !1;
      }
    }
    function le(e) {
      return U.value[e] || { state: "none" };
    }
    function ce(e, a) {
      U.value = { ...U.value, [e]: a };
    }
    function he(e) {
      if (!U.value[e]) return;
      const a = { ...U.value };
      delete a[e], U.value = a;
    }
    function Ae(e, a) {
      const t = Number(e);
      if (!Number.isFinite(t)) return "—";
      const o = Math.abs(t) >= 100 ? t.toFixed(0) : t.toFixed(2);
      return a === "CNY" ? `¥${o}` : a === "USD" ? `$${o}` : `${o} ${a || ""}`.trim();
    }
    function r(e) {
      return e === "five_hour" ? "5h" : e === "weekly" ? i("saved.quotaWeek") : e === "monthly" ? i("saved.quotaMonth") : e;
    }
    function l(e) {
      const a = le(e);
      if (a.state === "ok") {
        const t = a.data || {};
        if (t.kind === "balance" && t.balance)
          return `${i("saved.quotaRemaining")} ${Ae(t.balance.amount, t.balance.currency)}`;
        if (t.kind === "usage" && Array.isArray(t.windows) && t.windows.length) {
          const o = t.windows.map((p) => `${r(p.key)} ${Math.round(p.remainingPercent)}%`);
          return `${i("saved.quotaRemaining")} ${o.join(" · ")}`;
        }
        return "";
      }
      return a.state === "missing" ? i("saved.quotaMissingAkSk") : a.state === "error" ? i("saved.quotaFailed") : "";
    }
    function s(e) {
      const a = le(e);
      if (a.state === "missing" || a.state === "error") return a.message || l(e);
      if (a.state !== "ok") return "";
      const t = a.data || {}, o = [];
      if (t.plan && o.push(t.plan), t.kind === "balance" && t.balance && (o.push(`${i("saved.quotaRemaining")}: ${Ae(t.balance.amount, t.balance.currency)}`), t.balance.total != null && o.push(`${i("saved.quotaTotal")}: ${Ae(t.balance.total, t.balance.currency)}`), t.balance.used != null && o.push(`${i("saved.quotaUsed")}: ${Ae(t.balance.used, t.balance.currency)}`)), t.kind === "usage" && Array.isArray(t.windows))
        for (const p of t.windows) {
          let I = `${r(p.key)} ${i("saved.quotaRemaining")} ${Math.round(p.remainingPercent)}%`;
          p.resetsAt && (I += ` (${i("saved.quotaResets")} ${new Date(p.resetsAt).toLocaleString()})`), o.push(I);
        }
      return o.join(" · ") || l(e);
    }
    async function C({ autoTest: e = !0 } = {}) {
      W.value = !0, D.value = "", Y.value = "";
      try {
        const a = await fetch(`${w.apiBase}/models/saved`, { cache: "no-store" });
        if (!a.ok) throw new Error(`HTTP ${a.status}`);
        const t = await a.json();
        A.value = Array.isArray(t.models) ? t.models : [];
        const o = new Set(A.value.map((B) => B.id)), p = {};
        for (const [B, oe] of Object.entries(R.value))
          o.has(Number(B)) && (p[B] = oe);
        R.value = p;
        const I = {};
        for (const [B, oe] of Object.entries(H.value))
          o.has(Number(B)) && (I[B] = oe);
        H.value = I;
        const j = {};
        for (const B of Object.keys($.value))
          o.has(Number(B)) && (j[B] = $.value[B]);
        $.value = j;
        const Z = {};
        for (const [B, oe] of Object.entries(U.value))
          o.has(Number(B)) && (Z[B] = oe);
        U.value = Z, e && w.autoTest && A.value.length && await ye(), T.value && await Oe();
      } catch (a) {
        D.value = `${i("saved.loadFailed")}: ${a.message}`, Y.value = i("saved.loadFailedHint");
      } finally {
        W.value = !1;
      }
    }
    async function z(e, { silent: a = !1 } = {}) {
      ce(e, { state: "loading" });
      try {
        const t = await fetch(`${w.apiBase}/models/${e}/quota`, { cache: "no-store" }), o = await t.json().catch(() => ({}));
        if (t.status === 404) {
          he(e);
          return;
        }
        if (!t.ok || o.ok === !1) {
          if (a) {
            he(e);
            return;
          }
          o.code === "missing_aksk" ? ce(e, { state: "missing", message: o.message || "" }) : ce(e, { state: "error", message: o.message || `HTTP ${t.status}` });
          return;
        }
        if (!o.supported) {
          he(e);
          return;
        }
        ce(e, { state: "ok", data: o });
      } catch (t) {
        if (a) {
          he(e);
          return;
        }
        ce(e, { state: "error", message: t.message });
      }
    }
    async function V(e) {
      if (K(e).state !== "testing") {
        be(e, { state: "testing", message: "" });
        try {
          const a = await fetch(`${w.apiBase}/models/${e}/test`, { method: "POST" }), t = await a.json().catch(() => ({}));
          if (a.ok && t.ok)
            be(e, { state: "ok", message: t.message || i("okDefault"), latencyMs: t.latencyMs }), H.value = { ...H.value, [e]: "ok" }, z(e), c("test-success", { id: e, ...t });
          else {
            const o = t.message || "";
            be(e, { state: "fail", message: o || i("failDefault"), latencyMs: t.latencyMs }), H.value = { ...H.value, [e]: "fail" }, /429|限流|额度/.test(o) ? z(e, { silent: !0 }) : he(e), c("test-fail", { id: e, ...t });
          }
        } catch (a) {
          be(e, { state: "fail", message: `${i("networkError")}: ${a.message}` }), H.value = { ...H.value, [e]: "fail" }, he(e), c("test-fail", { id: e, message: a.message });
        }
        await Oe();
      }
    }
    async function ye() {
      if (!(d.value || !A.value.length)) {
        d.value = !0;
        try {
          await Promise.all(A.value.map((e) => V(e.id))), await Oe();
        } finally {
          d.value = !1;
        }
      }
    }
    async function yt(e) {
      if (G.value == null) {
        G.value = e.id, D.value = "", Y.value = "";
        try {
          const a = await fetch(`${w.apiBase}/models/${e.id}/default`, { method: "POST" });
          if (!a.ok) {
            const t = await a.json().catch(() => ({}));
            throw new Error(t.message || `HTTP ${a.status}`);
          }
          A.value = A.value.map((t) => ({ ...t, isDefault: t.id === e.id })), c("set-default", { id: e.id, model: { ...e, isDefault: !0 } });
        } catch (a) {
          D.value = `${i("saved.updateFailed")}: ${a.message}`;
        } finally {
          G.value = null;
        }
      }
    }
    async function gt(e) {
      if (!(x.value != null || G.value != null)) {
        x.value = e.id, D.value = "", Y.value = "";
        try {
          const a = e.displayName || e.modelName, t = await fetch(`${w.apiBase}/models/${e.id}/copy`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ displayName: `${a} ${i("saved.copySuffix")}` })
          });
          if (!t.ok) {
            const Z = await t.json().catch(() => ({}));
            throw new Error(Z.message || `HTTP ${t.status}`);
          }
          const o = await t.json(), p = o.id ?? o.model?.id, I = R.value[e.id], j = U.value[e.id];
          await C({ autoTest: !1 }), p != null && I && I.state !== "testing" ? (be(p, I), (I.state === "ok" || I.state === "fail") && (H.value = { ...H.value, [p]: I.state })) : w.autoTest && p != null && V(p), p != null && j && j.state !== "loading" && ce(p, j), c("copy", { fromId: e.id, id: p, model: o.model || { id: p } });
        } catch (a) {
          D.value = `${i("saved.updateFailed")}: ${a.message}`;
        } finally {
          x.value = null;
        }
      }
    }
    async function bt() {
      if (!(q.value || !A.value.length)) {
        q.value = !0, D.value = "", Y.value = "";
        try {
          const e = await fetch(`${w.apiBase}/models/export`, { cache: "no-store" });
          if (!e.ok) {
            const j = await e.json().catch(() => ({}));
            throw new Error(j.message || `HTTP ${e.status}`);
          }
          const a = await e.json(), t = new Blob([JSON.stringify(a, null, 2)], { type: "application/json" }), o = URL.createObjectURL(t), p = document.createElement("a"), I = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:T]/g, "").slice(0, 14);
          p.href = o, p.download = `ai-model-form-${I}.json`, document.body.appendChild(p), p.click(), p.remove(), setTimeout(() => URL.revokeObjectURL(o), 1e3), c("export", { count: Array.isArray(a.models) ? a.models.length : A.value.length });
        } catch (e) {
          D.value = `${i("saved.updateFailed")}: ${e.message}`;
        } finally {
          q.value = !1;
        }
      }
    }
    function kt() {
      ne.value || se.value?.click();
    }
    async function At(e) {
      const a = e.target, t = a.files && a.files[0];
      if (a.value = "", !t) return;
      ne.value = !0, D.value = "", Y.value = "";
      const o = new Set(A.value.map((p) => p.id));
      try {
        let p;
        try {
          p = JSON.parse(await t.text());
        } catch {
          throw new Error(i("saved.importInvalidJson"));
        }
        const I = Array.isArray(p) ? p : p?.models;
        if (!Array.isArray(I)) throw new Error(i("saved.importInvalidFormat"));
        const j = await fetch(`${w.apiBase}/models/import`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ models: I })
        }), Z = await j.json().catch(() => ({}));
        if (!j.ok) throw new Error(Z.message || `HTTP ${j.status}`);
        await C({ autoTest: !1 });
        const B = Z.imported ?? 0;
        c("import", { imported: B, skipped: Z.skipped ?? 0 }), B ? w.autoTest && A.value.filter((oe) => !o.has(oe.id)).forEach((oe) => V(oe.id)) : D.value = i("saved.importNothing");
      } catch (p) {
        D.value = `${i("saved.importFailed")}: ${p.message}`;
      } finally {
        ne.value = !1;
      }
    }
    function wt(e) {
      S.value = e, clearTimeout(ge), ge = setTimeout(() => {
        S.value === e && (S.value = null);
      }, 3e3);
    }
    async function Ct(e) {
      clearTimeout(ge), S.value = null, G.value = e, D.value = "", Y.value = "";
      try {
        const a = await fetch(`${w.apiBase}/models/${e}`, { method: "DELETE" });
        if (!a.ok) {
          const t = await a.json().catch(() => ({}));
          throw new Error(t.message || `HTTP ${a.status}`);
        }
        F.value === e && (F.value = void 0), c("delete", { id: e }), await C({ autoTest: !1 });
      } catch (a) {
        D.value = `${i("saved.updateFailed")}: ${a.message}`;
      } finally {
        G.value = null;
      }
    }
    function ot() {
      Bt(() => _.value?.focus?.());
    }
    function lt() {
      S.value = null, F.value = null, ot();
    }
    function Mt(e) {
      S.value = null, F.value = e.id, ot();
    }
    function Le() {
      F.value = void 0;
    }
    async function xt(e) {
      const a = F.value !== null && F.value !== void 0;
      F.value = void 0, c("save", { ...e, isEdit: a }), await C({ autoTest: !1 }), w.autoTest && e.id != null && V(e.id);
    }
    function nt() {
      return `ai-model-form-auto-select:${w.apiBase}`;
    }
    function st() {
      try {
        T.value = localStorage.getItem(nt()) !== "0";
      } catch {
        T.value = !0;
      }
    }
    function It() {
      try {
        localStorage.setItem(nt(), T.value ? "1" : "0");
      } catch {
      }
    }
    function Je() {
      X && (clearInterval(X), X = null);
    }
    function Ue() {
      Je();
      const e = Number(w.checkInterval);
      !T.value || !(e > 0) || (X = setInterval(() => {
        it();
      }, e));
    }
    function St() {
      T.value = !T.value, It(), T.value ? (Ue(), it()) : Je();
    }
    async function Oe() {
      if (!T.value || te) return;
      const e = A.value.find((t) => t.isDefault);
      if (!e || K(e.id).state !== "fail") return;
      const a = A.value.find((t) => t.id !== e.id && K(t.id).state === "ok");
      if (a) {
        te = !0;
        try {
          if (!(await fetch(`${w.apiBase}/models/${a.id}/default`, { method: "POST" })).ok) return;
          A.value = A.value.map((p) => ({ ...p, isDefault: p.id === a.id }));
          const o = { ...a, isDefault: !0 };
          c("set-default", { id: a.id, model: o, auto: !0 }), c("auto-switch", { from: e, to: o });
        } catch {
        } finally {
          te = !1;
        }
      }
    }
    async function it() {
      if (!T.value || te || !A.value.length) return;
      const e = A.value.find((t) => t.isDefault);
      if (!e || K(e.id).state === "testing" || (await V(e.id), K(e.id).state === "ok") || A.value.find((t) => t.isDefault)?.id !== e.id) return;
      const a = A.value.filter((t) => t.id !== e.id);
      a.length && (await Promise.all(a.map((t) => V(t.id))), await Oe());
    }
    let rt = "", dt = !1;
    function ut(e) {
      typeof document > "u" || e === dt || (e ? (rt = document.body.style.overflow, document.body.style.overflow = "hidden") : document.body.style.overflow = rt, dt = e);
    }
    function ct(e) {
      e.key === "Escape" && F.value !== void 0 && (e.preventDefault(), Le());
    }
    return we(F, (e) => ut(e !== void 0)), we(() => w.apiBase, () => {
      A.value = [], R.value = {}, U.value = {}, $.value = {}, F.value = void 0, st(), Ue(), C();
    }), we(() => w.theme, () => {
      $.value = {};
    }), we(() => w.checkInterval, () => {
      T.value && Ue();
    }), Dt(() => {
      st(), C(), Ue(), window.addEventListener("keydown", ct);
    }), qt(() => {
      clearTimeout(ge), Je(), ut(!1), window.removeEventListener("keydown", ct);
    }), E({ refresh: C, testAll: ye }), (e, a) => (u(), f("div", {
      class: "saved-wrap",
      style: He(Me.value)
    }, [
      n("div", lo, [
        n("div", no, [
          g(h, {
            name: "server",
            size: 16,
            color: "var(--text-dim)"
          }),
          n("span", null, y(v(i)("saved.title")), 1),
          A.value.length ? (u(), f("span", so, y(A.value.length), 1)) : M("", !0)
        ]),
        n("div", io, [
          n("button", {
            type: "button",
            role: "switch",
            class: P(["auto-select", { on: T.value }]),
            "aria-checked": T.value,
            title: v(i)("saved.autoSelectHint"),
            onClick: St
          }, [
            a[3] || (a[3] = n("span", { class: "switch" }, [
              n("span", { class: "switch-thumb" })
            ], -1)),
            n("span", null, y(v(i)("saved.autoSelect")), 1)
          ], 10, ro),
          A.value.length ? (u(), f("button", {
            key: 0,
            type: "button",
            class: "btn btn-outline btn-sm",
            disabled: d.value,
            onClick: ye
          }, [
            g(h, {
              name: d.value ? "loader" : "zap",
              size: 13,
              color: "currentColor",
              class: P({ spin: d.value })
            }, null, 8, ["name", "class"]),
            J(" " + y(d.value ? v(i)("saved.testingAll") : v(i)("saved.testAll")), 1)
          ], 8, uo)) : M("", !0),
          n("button", {
            type: "button",
            class: "btn btn-outline btn-sm",
            disabled: W.value,
            onClick: a[0] || (a[0] = (t) => C())
          }, [
            g(h, {
              name: W.value ? "loader" : "refresh",
              size: 13,
              color: "currentColor",
              class: P({ spin: W.value })
            }, null, 8, ["name", "class"]),
            J(" " + y(v(i)("saved.refresh")), 1)
          ], 8, co),
          n("button", {
            type: "button",
            class: "btn btn-outline btn-sm btn-icon",
            title: v(i)("saved.import"),
            "aria-label": v(i)("saved.import"),
            disabled: ne.value,
            onClick: kt
          }, [
            g(h, {
              name: ne.value ? "loader" : "upload",
              size: 13,
              color: "currentColor",
              class: P({ spin: ne.value })
            }, null, 8, ["name", "class"])
          ], 8, vo),
          n("button", {
            type: "button",
            class: "btn btn-outline btn-sm btn-icon",
            title: v(i)("saved.export"),
            "aria-label": v(i)("saved.export"),
            disabled: q.value || !A.value.length,
            onClick: bt
          }, [
            g(h, {
              name: q.value ? "loader" : "download",
              size: 13,
              color: "currentColor",
              class: P({ spin: q.value })
            }, null, 8, ["name", "class"])
          ], 8, po),
          n("button", {
            type: "button",
            class: "btn btn-primary btn-sm",
            onClick: lt
          }, [
            g(h, {
              name: "plus",
              size: 13,
              color: "currentColor"
            }),
            J(" " + y(v(i)("saved.add")), 1)
          ])
        ])
      ]),
      n("input", {
        ref_key: "fileInputRef",
        ref: se,
        type: "file",
        accept: ".json,application/json",
        class: "file-input",
        onChange: At
      }, null, 544),
      g(Xe, { name: "banner" }, {
        default: Ze(() => [
          D.value ? (u(), f("div", mo, [
            g(h, {
              name: "alertCircle",
              size: 14,
              color: "var(--error)",
              class: "error-icon"
            }),
            n("div", fo, [
              n("span", null, y(D.value), 1),
              Y.value ? (u(), f("span", ho, y(Y.value), 1)) : M("", !0)
            ])
          ])) : M("", !0)
        ]),
        _: 1
      }),
      W.value && !A.value.length ? (u(), f("div", yo, [
        g(h, {
          name: "loader",
          size: 18,
          color: "var(--text-muted)",
          class: "spin"
        }),
        n("p", go, y(v(i)("saved.loading")), 1)
      ])) : A.value.length ? (u(!0), f(Ce, { key: 2 }, Re(Ve.value, (t) => (u(), f("section", {
        key: t.key,
        class: P(["model-group", `model-group--${t.key}`])
      }, [
        n("button", {
          type: "button",
          class: P(["group-head", { "is-collapsed": ke(t.key) }]),
          "aria-expanded": !ke(t.key),
          title: ke(t.key) ? v(i)("saved.expand") : v(i)("saved.collapse"),
          onClick: (o) => je(t.key)
        }, [
          g(h, {
            name: ke(t.key) ? "chevronRight" : "chevronDown",
            size: 12,
            color: "currentColor",
            class: "group-chevron"
          }, null, 8, ["name"]),
          a[4] || (a[4] = n("span", {
            class: "group-dot",
            "aria-hidden": "true"
          }, null, -1)),
          n("span", Mo, y(t.title), 1),
          n("span", xo, y(t.models.length), 1),
          n("span", Io, y(t.hint), 1)
        ], 10, Co),
        ke(t.key) ? M("", !0) : (u(), f(Ce, { key: 0 }, [
          t.models.length ? (u(), f("div", Fo, [
            (u(!0), f(Ce, null, Re(t.models, (o) => (u(), f("div", {
              key: o.id,
              class: P(["model-card", {
                "is-default": o.isDefault,
                "is-dragging": ae.value && ae.value.id === o.id,
                "is-drag-over": de.value === o.id && ae.value && ae.value.id !== o.id
              }]),
              onDragover: (p) => Qe(o, t.key, p),
              onDrop: (p) => Ge(o, t.key, p)
            }, [
              n("span", {
                class: "drag-handle",
                draggable: "true",
                role: "button",
                title: v(i)("saved.dragHint"),
                "aria-label": v(i)("saved.dragHint"),
                onDragstart: (p) => Be(o, t.key, p),
                onDragend: Ye
              }, [
                g(h, {
                  name: "grip",
                  size: 14,
                  color: "currentColor"
                })
              ], 40, Ro),
              n("div", Ko, [
                me(o) ? (u(), f("img", {
                  key: 0,
                  class: "model-logo",
                  src: me(o),
                  alt: "",
                  width: "22",
                  height: "22",
                  onError: (p) => Ne(o)
                }, null, 40, No)) : (u(), f("span", Po, y(Pe(o)), 1))
              ]),
              n("div", Do, [
                n("div", qo, [
                  n("span", {
                    class: "model-name",
                    title: o.displayName || o.modelName
                  }, y(o.displayName || o.modelName), 9, To),
                  o.isDefault ? (u(), f("span", Bo, [
                    g(h, {
                      name: "star",
                      size: 10,
                      color: "currentColor"
                    }),
                    J(" " + y(v(i)("saved.default")), 1)
                  ])) : M("", !0),
                  n("span", {
                    class: P(["status-pill", `is-${K(o.id).state}`]),
                    title: Ie(o.id)
                  }, [
                    K(o.id).state === "testing" ? (u(), ee(h, {
                      key: 0,
                      name: "loader",
                      size: 10,
                      color: "currentColor",
                      class: "spin"
                    })) : (u(), f("span", Uo)),
                    J(" " + y(De(o.id)) + " ", 1),
                    Te(o.id) ? (u(), f("span", {
                      key: 2,
                      class: "status-latency",
                      title: v(i)("saved.latencyHint")
                    }, y(Te(o.id)), 9, Oo)) : M("", !0)
                  ], 10, Lo)
                ]),
                n("div", Ho, [
                  n("span", {
                    class: "meta-model",
                    title: o.modelName
                  }, y(o.modelName), 9, $o),
                  a[5] || (a[5] = n("span", { class: "meta-dot" }, null, -1)),
                  n("span", {
                    class: "meta-endpoint",
                    title: o.endpoint
                  }, y(o.endpoint), 9, _o)
                ]),
                o.apiKeyMasked ? (u(), f("div", zo, [
                  g(h, {
                    name: "key",
                    size: 11,
                    color: "var(--text-muted)"
                  }),
                  n("span", null, y(o.apiKeyMasked), 1)
                ])) : M("", !0),
                l(o.id) ? (u(), f("div", {
                  key: 1,
                  class: P(["model-quota", `is-${le(o.id).state}`]),
                  title: s(o.id)
                }, [
                  g(h, {
                    name: "wallet",
                    size: 11,
                    color: "currentColor"
                  }),
                  n("span", null, y(l(o.id)), 1)
                ], 10, Vo)) : M("", !0),
                K(o.id).state === "fail" && K(o.id).message ? (u(), f("div", {
                  key: 2,
                  class: "status-msg",
                  title: K(o.id).message
                }, y(K(o.id).message), 9, jo)) : M("", !0)
              ]),
              n("div", Qo, [
                o.isDefault ? M("", !0) : (u(), f("button", {
                  key: 0,
                  type: "button",
                  class: "icon-btn",
                  title: v(i)("saved.setDefault"),
                  "aria-label": v(i)("saved.setDefault"),
                  disabled: G.value === o.id,
                  onClick: (p) => yt(o)
                }, [
                  g(h, {
                    name: "star",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, Yo)),
                n("button", {
                  type: "button",
                  class: "icon-btn",
                  title: v(i)("saved.test"),
                  "aria-label": v(i)("saved.test"),
                  disabled: K(o.id).state === "testing",
                  onClick: (p) => V(o.id)
                }, [
                  g(h, {
                    name: K(o.id).state === "testing" ? "loader" : "zap",
                    size: 14,
                    color: "currentColor",
                    class: P({ spin: K(o.id).state === "testing" })
                  }, null, 8, ["name", "class"])
                ], 8, Go),
                n("button", {
                  type: "button",
                  class: "icon-btn",
                  title: v(i)("saved.edit"),
                  "aria-label": v(i)("saved.edit"),
                  onClick: (p) => Mt(o)
                }, [
                  g(h, {
                    name: "edit",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, Jo),
                n("button", {
                  type: "button",
                  class: "icon-btn",
                  title: v(i)("saved.copy"),
                  "aria-label": v(i)("saved.copy"),
                  disabled: x.value === o.id || G.value === o.id,
                  onClick: (p) => gt(o)
                }, [
                  g(h, {
                    name: x.value === o.id ? "loader" : "copy",
                    size: 14,
                    color: "currentColor",
                    class: P({ spin: x.value === o.id })
                  }, null, 8, ["name", "class"])
                ], 8, Wo),
                xe(o) ? (u(), f("a", {
                  key: 1,
                  class: "icon-btn",
                  href: xe(o),
                  target: "_blank",
                  rel: "noopener noreferrer",
                  title: v(i)("saved.usagePage"),
                  "aria-label": v(i)("saved.usagePage")
                }, [
                  g(h, {
                    name: "externalLink",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, Xo)) : M("", !0),
                S.value === o.id ? (u(), f("button", {
                  key: 2,
                  type: "button",
                  class: "confirm-btn",
                  onClick: (p) => Ct(o.id)
                }, y(v(i)("saved.confirmDelete")), 9, Zo)) : (u(), f("button", {
                  key: 3,
                  type: "button",
                  class: "icon-btn danger",
                  title: v(i)("saved.delete"),
                  "aria-label": v(i)("saved.delete"),
                  onClick: (p) => wt(o.id)
                }, [
                  g(h, {
                    name: "trash",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, el))
              ])
            ], 42, Eo))), 128))
          ])) : (u(), f("div", So, y(t.empty), 1))
        ], 64))
      ], 2))), 128)) : (u(), f("div", bo, [
        n("div", ko, [
          g(h, {
            name: "cpu",
            size: 22,
            color: "var(--text-muted)"
          })
        ]),
        n("p", Ao, y(v(i)("saved.empty")), 1),
        n("p", wo, y(v(i)("saved.emptyHint")), 1),
        n("button", {
          type: "button",
          class: "btn btn-primary btn-sm",
          onClick: lt
        }, [
          g(h, {
            name: "plus",
            size: 13,
            color: "currentColor"
          }),
          J(" " + y(v(i)("saved.add")), 1)
        ])
      ])),
      (u(), ee(Tt, { to: "body" }, [
        g(Xe, { name: "modal" }, {
          default: Ze(() => [
            F.value !== void 0 ? (u(), f("div", {
              key: 0,
              class: "modal-overlay",
              style: He(Me.value),
              onMousedown: O(Le, ["self"])
            }, [
              n("div", {
                ref_key: "modalRef",
                ref: _,
                class: "modal-card",
                role: "dialog",
                "aria-modal": "true",
                "aria-label": Ke.value,
                tabindex: "-1"
              }, [
                n("div", al, [
                  n("span", ol, [
                    g(h, {
                      name: F.value === null ? "plus" : "edit",
                      size: 15,
                      color: "var(--text-dim)"
                    }, null, 8, ["name"]),
                    J(" " + y(Ke.value), 1)
                  ]),
                  n("button", {
                    type: "button",
                    class: "icon-btn",
                    title: v(i)("saved.close"),
                    "aria-label": v(i)("saved.close"),
                    onClick: Le
                  }, [
                    g(h, {
                      name: "close",
                      size: 15,
                      color: "currentColor"
                    })
                  ], 8, ll)
                ]),
                n("div", nl, [
                  (u(), ee(to, {
                    key: F.value ?? "__new__",
                    "api-base": m.apiBase,
                    initial: re.value,
                    theme: m.theme,
                    locale: m.locale,
                    "saved-models": A.value,
                    "saved-providers": ie.value,
                    onSave: xt,
                    onCancel: Le,
                    onTestSuccess: a[1] || (a[1] = (t) => c("test-success", t)),
                    onTestFail: a[2] || (a[2] = (t) => c("test-fail", t))
                  }, null, 8, ["api-base", "initial", "theme", "locale", "saved-models", "saved-providers"]))
                ])
              ], 8, tl)
            ], 36)) : M("", !0)
          ]),
          _: 1
        })
      ]))
    ], 4));
  }
}, rl = /* @__PURE__ */ tt(sl, [["__scopeId", "data-v-16862a62"]]);
export {
  to as AddModelForm,
  rl as SavedModelList,
  h as SvgIcon,
  Lt as icons
};
