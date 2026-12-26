import { computed as R, openBlock as u, createElementBlock as m, normalizeStyle as He, normalizeClass as P, Fragment as Ae, renderList as Fe, ref as b, watch as ke, createElementVNode as s, toDisplayString as y, unref as p, createVNode as g, withDirectives as ve, withKeys as pe, withModifiers as H, vModelText as Se, createCommentVNode as C, createBlock as ee, createTextVNode as G, vModelDynamic as Rt, vShow as vt, Transition as Xe, withCtx as Ze, onMounted as Pt, onBeforeUnmount as Dt, Teleport as Tt, nextTick as qt } from "/vendor/vue.esm-browser.prod.js";
const Bt = {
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
    "M9 17H7A5 5 0 0 1 7 7h2",
    "M15 7h2a5 5 0 0 1 0 10h-2",
    "M8 12h8"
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
}, tt = (f, L) => {
  const A = f.__vccOpts || f;
  for (const [w, c] of L)
    A[w] = c;
  return A;
}, Lt = ["width", "height", "stroke", "stroke-width"], Ut = ["d"], Ot = {
  __name: "SvgIcon",
  props: {
    name: { type: String, required: !0 },
    size: { type: [Number, String], default: 16 },
    color: { type: String, default: null },
    strokeWidth: { type: [Number, String], default: 1.75 },
    className: { type: String, default: "" },
    style: { type: [String, Object], default: null }
  },
  setup(f) {
    const L = f, A = R(() => Bt[L.name] ?? ["M12 12m-1 0a1 1 0 1 0 2 0 1 1 0 0 0-2 0"]);
    return (w, c) => (u(), m("svg", {
      width: f.size,
      height: f.size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: f.color || "currentColor",
      "stroke-width": f.strokeWidth,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      class: P(["svg-icon", f.className]),
      style: He(f.style),
      "aria-hidden": "true"
    }, [
      (u(!0), m(Ae, null, Fe(A.value, (j, i) => (u(), m("path", {
        key: i,
        d: j
      }, null, 8, Ut))), 128))
    ], 14, Lt));
  }
}, h = /* @__PURE__ */ tt(Ot, [["__scopeId", "data-v-457c6c21"]]), Ht = {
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
}, $t = {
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
  "zh-CN": Ht,
  "en-US": $t
}, pt = Object.keys($e), Pe = "zh-CN";
function _e(f) {
  return f && $e[f] ? f : Pe;
}
function mt(f) {
  const L = R(() => $e[_e(f.value)] || $e[Pe]);
  function A(w) {
    const c = w.split(".");
    let j = L.value;
    for (const i of c) {
      if (j == null) return w;
      j = j[i];
    }
    return j ?? w;
  }
  return { t: A, locale: R(() => _e(f.value)) };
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
], _t = [
  "https://cdn.jsdelivr.net/npm/@lobehub/icons-static-png",
  "https://unpkg.com/@lobehub/icons-static-png",
  "https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files"
], zt = "data:image/png;base64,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", Vt = "data:image/png;base64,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", jt = "M41 0.726562C76.5753 0.726562 82 6.15121 82 41.7266C82 77.3019 76.5753 82.7266 41 82.7266C5.42465 82.7266 0 77.3019 0 41.7266C0 6.15121 5.42465 0.726562 41 0.726562ZM40.8906 16.4258C26.9164 16.4258 15.5879 27.7543 15.5879 41.7285C15.5879 46.7757 15.5879 58.0219 15.5879 63.665C15.588 65.5281 17.091 67.0312 18.9541 67.0312H40.8906C54.8647 67.0311 66.1932 55.7026 66.1934 41.7285C66.1934 27.7544 54.8647 16.4259 40.8906 16.4258ZM40.8906 21.4863C52.0699 21.4864 61.1328 30.5492 61.1328 41.7285C61.1327 52.9078 52.0699 61.9706 40.8906 61.9707C29.7113 61.9707 20.6485 52.9078 20.6484 41.7285C20.6484 30.5491 29.7113 21.4863 40.8906 21.4863ZM32.6445 32.2549C31.9921 32.0027 31.3503 32.6469 31.5996 33.3037L39.3145 53.6045C39.6345 54.4468 40.877 54.2162 40.877 53.3145V41.6836H52.665C53.5605 41.6836 53.7908 40.4368 52.9551 40.1133L32.6445 32.2549Z";
function Qt(f) {
  const A = `<svg width="82" height="82" viewBox="0 0.726562 82 82" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="${jt}" fill="${f === "light" ? "#26251E" : "#E8E6E1"}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(A)}`;
}
function et(f, L = "dark") {
  if (!f) return [];
  if (f === "agnes") return [zt];
  if (f === "agnes-cn") return [Vt];
  if (f === "opendesign") return [Qt(L)];
  const A = f.endsWith("-color") ? "dark" : L;
  return _t.map((w) => `${w}/${A}/${f}.png`);
}
const ze = {};
for (const f of at)
  try {
    ze[new URL(f.url).hostname.toLowerCase()] = f.icon;
  } catch {
  }
ze["127.0.0.1"] = "ollama";
ze["api.minimax.chat"] = "minimax-color";
function ft(f) {
  if (typeof f != "string" || !f.trim()) return "";
  let L = "";
  try {
    L = new URL(f.trim()).hostname.toLowerCase();
  } catch {
    return "";
  }
  return ze[L] || "";
}
function Yt(f, L = "dark") {
  return et(ft(f), L);
}
const Gt = {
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
}, Jt = {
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
function ht(f) {
  return f === "light" ? Jt : Gt;
}
const Wt = {
  key: 0,
  class: "field"
}, Xt = { class: "field-label" }, Zt = { class: "combo-input-row" }, ea = ["placeholder"], ta = {
  key: 0,
  class: "dropdown"
}, aa = ["onMousedown"], la = ["src", "alt", "onError"], oa = { class: "item-label" }, na = { class: "item-url" }, sa = {
  key: 0,
  class: "field-hint"
}, ia = { class: "field" }, ra = { class: "field-label" }, da = { class: "combo-input-row" }, ua = ["src", "alt"], ca = ["placeholder"], va = {
  key: 0,
  class: "dropdown"
}, pa = ["onMousedown"], ma = ["src", "alt", "onError"], fa = { class: "item-label" }, ha = { class: "item-url" }, ya = {
  key: 0,
  class: "field-error"
}, ga = { class: "field" }, ba = { class: "field-label" }, ka = { class: "input-wrap" }, Aa = ["type", "placeholder"], wa = { class: "field" }, Ca = { class: "field-label" }, Ma = { class: "combo-input-row" }, xa = ["placeholder"], Ia = ["title", "aria-label", "disabled"], Sa = {
  key: 0,
  class: "dropdown"
}, Fa = {
  key: 0,
  class: "dropdown-loading"
}, Ea = {
  key: 1,
  class: "dropdown-loading"
}, Ka = ["onMousedown"], Na = { class: "item-label" }, Ra = {
  key: 0,
  class: "item-url"
}, Pa = {
  key: 0,
  class: "field-error"
}, Da = { class: "field" }, Ta = { class: "field-label" }, qa = { class: "input-wrap" }, Ba = ["placeholder"], La = {
  key: 1,
  class: "ark-usage"
}, Ua = { class: "ark-usage-hint" }, Oa = { class: "field" }, Ha = { class: "field-label" }, $a = { class: "input-wrap" }, _a = ["placeholder"], za = { class: "field" }, Va = { class: "field-label" }, ja = { class: "input-wrap" }, Qa = ["placeholder"], Ya = { class: "actions" }, Ga = { class: "actions-right" }, Ja = ["disabled"], Wa = ["disabled"], Xa = ["disabled"], Za = {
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
      default: Pe,
      validator: (f) => pt.includes(f) || f == null || f === ""
    }
  },
  emits: ["save", "cancel", "test-success", "test-fail"],
  setup(f, { emit: L }) {
    const A = f, w = R(() => _e(A.locale)), { t: c } = mt(w), j = R(() => A.initial?.id != null), i = R(() => ht(A.theme));
    function we(r) {
      return et(r, A.theme)[0] || "";
    }
    function k(r, o) {
      const n = r.target, M = et(o, A.theme), N = Number(n.dataset.candidate || 0) + 1;
      N < M.length ? (n.dataset.candidate = String(N), n.src = M[N]) : n.style.display = "none";
    }
    const J = L, d = b({
      endpoint: A.initial?.endpoint ?? "",
      modelName: A.initial?.modelName ?? "",
      displayName: A.initial?.displayName ?? "",
      apiKey: A.initial?.apiKey ?? "",
      accessKeyId: A.initial?.accessKeyId ?? "",
      secretAccessKey: A.initial?.secretAccessKey ?? ""
    }), D = R(
      () => /volces\.com\/api\/(plan|coding)/i.test(d.value.endpoint.trim())
    ), Q = R(
      () => j.value && A.initial?.hasAkSk ? c("akskEditPlaceholder") : c("akskPlaceholder")
    ), K = b({ endpoint: "", modelName: "" }), $ = b(!1), O = b(!1), _ = b(!1), Y = b(!1), x = b(null), T = b(!1), se = b(null), ie = b(""), S = b(!1), ye = b(null), q = b(""), W = b(!1), te = b([]), F = R(
      () => at.map((r) => ({ ...r, label: c(`provider.${r.id}`) }))
    ), z = b(!1), Ee = b(null), re = b(""), de = b(""), Ce = b(!1);
    let ge = 0;
    const Ke = R(() => {
      if (Array.isArray(A.savedProviders)) return A.savedProviders;
      const r = /* @__PURE__ */ new Map();
      for (const o of A.savedModels || []) {
        const n = typeof o?.endpoint == "string" ? o.endpoint.trim().replace(/\/+$/, "") : "";
        if (!n) continue;
        const M = F.value.find((ae) => ae.url === n), N = r.get(n) || {
          endpoint: n,
          label: M?.label || n,
          icon: M?.icon || "",
          keyCount: 0,
          models: []
        };
        N.keyCount += 1, typeof o.modelName == "string" && o.modelName && N.models.push(o.modelName), r.set(n, N);
      }
      return Array.from(r.values());
    }), E = R(() => {
      const r = re.value.trim().toLowerCase();
      return r ? Ke.value.filter(
        (o) => o.label.toLowerCase().includes(r) || o.endpoint.toLowerCase().includes(r)
      ) : Ke.value;
    }), me = R(
      () => Ke.value.find((r) => r.endpoint === d.value.endpoint.trim().replace(/\/+$/, ""))
    );
    function De() {
      z.value = !z.value, z.value && Ee.value?.focus();
    }
    function Te() {
      setTimeout(() => {
        z.value = !1;
      }, 150);
    }
    async function qe(r) {
      if (!r) return;
      re.value = r.label, z.value = !1, de.value = "", d.value.endpoint = r.endpoint, ie.value = r.endpoint, K.value.endpoint = "", X(r.endpoint);
      const o = ++ge;
      Ce.value = !0;
      try {
        const n = await fetch(
          `${A.apiBase}/provider-credential?endpoint=${encodeURIComponent(r.endpoint)}`
        );
        if (!n.ok) {
          de.value = c("savedProviderKeyFailed");
          return;
        }
        const M = await n.json();
        if (o !== ge) return;
        M?.apiKey && (d.value.apiKey = M.apiKey, de.value = c("savedProviderFilled")), M?.accessKeyId && (d.value.accessKeyId = M.accessKeyId), M?.secretAccessKey && (d.value.secretAccessKey = M.secretAccessKey);
      } catch {
        o === ge && (de.value = c("savedProviderKeyFailed"));
      } finally {
        o === ge && (Ce.value = !1);
      }
    }
    const ue = R(() => F.value.find((r) => r.url === d.value.endpoint)), Ne = R(() => {
      const r = F.value, o = ie.value.toLowerCase();
      return o ? r.filter(
        (n) => n.label.toLowerCase().includes(o) || n.url.toLowerCase().includes(o)
      ) : r;
    });
    function le() {
      ie.value = d.value.endpoint, T.value = !0, x.value = null;
    }
    function fe() {
      T.value = !T.value, T.value && se.value?.focus();
    }
    function be(r) {
      r && (d.value.endpoint = r.url, ie.value = r.url, T.value = !1, K.value.endpoint = "", x.value = null, X(r.url));
    }
    function Me() {
      setTimeout(() => {
        T.value = !1;
      }, 150);
    }
    const ne = R(() => {
      const r = q.value.toLowerCase();
      return r ? te.value.filter(
        (o) => o.id.toLowerCase().includes(r) || (o.desc || "").toLowerCase().includes(r)
      ) : te.value;
    });
    function Ve() {
      q.value = d.value.modelName, S.value = !0, x.value = null;
    }
    function je() {
      S.value = !S.value, S.value && (ye.value?.focus(), !te.value.length && d.value.endpoint && X(d.value.endpoint));
    }
    function Be(r) {
      r && (d.value.modelName = r.id, q.value = r.id, S.value = !1, K.value.modelName = "", x.value = null);
    }
    function Qe() {
      S.value = !0, !te.value.length && d.value.endpoint && X(d.value.endpoint);
    }
    function Ye() {
      setTimeout(() => {
        S.value = !1;
      }, 150);
    }
    function Ge() {
      const r = d.value.endpoint.trim();
      !r || W.value || (q.value = "", S.value = !0, X(r));
    }
    let he = 0;
    async function X(r) {
      if (!r) return;
      const o = ++he;
      W.value = !0;
      try {
        const n = {}, M = d.value.apiKey.trim();
        M && (n["x-api-key"] = M);
        const N = await fetch(
          `${A.apiBase}/models?endpoint=${encodeURIComponent(r)}`,
          { headers: n }
        );
        if (N.ok) {
          const ae = await N.json();
          if (o !== he) return;
          te.value = (ae.models || []).map(
            (Ie) => typeof Ie == "string" ? { id: Ie } : Ie
          );
        }
      } catch {
      } finally {
        o === he && (W.value = !1);
      }
    }
    ke(() => A.initial, (r) => {
      d.value = {
        endpoint: r?.endpoint ?? "",
        modelName: r?.modelName ?? "",
        displayName: r?.displayName ?? "",
        apiKey: r?.apiKey ?? "",
        accessKeyId: r?.accessKeyId ?? "",
        secretAccessKey: r?.secretAccessKey ?? ""
      }, K.value = { endpoint: "", modelName: "" }, x.value = null, ie.value = "", q.value = "", re.value = "", de.value = "", ge += 1, Ce.value = !1, ie.value = "", q.value = "", te.value = [], he += 1, W.value = !1;
    }), ke(() => d.value.apiKey, (r, o) => {
      const n = o && o.trim().length > 0, M = r && r.trim().length > 0;
      n !== M && d.value.endpoint && X(d.value.endpoint);
    });
    function ce() {
      K.value = { endpoint: "", modelName: "" };
      let r = !0;
      return d.value.endpoint.trim() || (K.value.endpoint = c("errEndpointRequired"), r = !1), d.value.modelName.trim() || (K.value.modelName = c("errModelRequired"), r = !1), r;
    }
    async function xe() {
      if (ce()) {
        Y.value = !0, x.value = null;
        try {
          const r = await fetch(`${A.apiBase}/test`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: A.initial?.id ?? void 0,
              endpoint: d.value.endpoint,
              modelName: d.value.modelName,
              apiKey: d.value.apiKey
            })
          }), o = await r.json();
          r.ok && o.ok ? (x.value = { ok: !0, message: o.message || c("okDefault") }, J("test-success", o)) : (x.value = { ok: !1, message: o.message || c("failDefault") }, J("test-fail", o));
        } catch (r) {
          x.value = { ok: !1, message: `${c("networkError")}: ${r.message}` }, J("test-fail", { message: r.message });
        } finally {
          Y.value = !1;
        }
      }
    }
    async function Re(r = !1) {
      if (ce()) {
        r ? _.value = !0 : O.value = !0;
        try {
          const o = {
            endpoint: d.value.endpoint.trim(),
            modelName: d.value.modelName.trim(),
            displayName: d.value.displayName.trim() || d.value.modelName.trim(),
            apiKey: d.value.apiKey
          };
          D.value && (o.accessKeyId = d.value.accessKeyId.trim(), o.secretAccessKey = d.value.secretAccessKey.trim());
          const n = A.initial?.id, M = await fetch(
            n != null ? `${A.apiBase}/models/${n}` : `${A.apiBase}/models`,
            {
              method: n != null ? "PUT" : "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(o)
            }
          ), N = await M.json();
          if (!M.ok) {
            x.value = { ok: !1, message: N.message || c("saveFailDefault") };
            return;
          }
          const ae = N.id ?? n;
          if (r && ae != null && !(await fetch(`${A.apiBase}/models/${ae}/default`, { method: "POST" })).ok) {
            x.value = { ok: !1, message: c("saveAndUseFail") }, J("save", { ...o, id: ae });
            return;
          }
          J("save", { ...o, id: ae, ...r ? { isDefault: !0 } : {} });
        } catch (o) {
          x.value = { ok: !1, message: `${c("networkError")}: ${o.message}` };
        } finally {
          O.value = !1, _.value = !1;
        }
      }
    }
    return ke(() => [d.value.endpoint, d.value.modelName, d.value.apiKey], () => {
      x.value = null;
    }), (r, o) => (u(), m("div", {
      class: "form-wrap",
      style: He(i.value)
    }, [
      !j.value && f.savedProviders.length ? (u(), m("div", Wt, [
        s("label", Xt, y(p(c)("savedProvider")), 1),
        s("div", {
          class: P(["combobox", { open: z.value }])
        }, [
          s("div", Zt, [
            g(h, {
              name: "server",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ve(s("input", {
              ref_key: "providerInputRef",
              ref: Ee,
              "onUpdate:modelValue": o[0] || (o[0] = (n) => re.value = n),
              class: "combo-input",
              placeholder: p(c)("savedProviderPlaceholder"),
              autocomplete: "off",
              onFocus: o[1] || (o[1] = (n) => z.value = !0),
              onBlur: Te,
              onInput: o[2] || (o[2] = (n) => z.value = !0),
              onKeydown: [
                o[3] || (o[3] = pe(H((n) => qe(E.value[0]), ["prevent"]), ["enter"])),
                o[4] || (o[4] = pe(H((n) => z.value = !1, ["stop"]), ["escape"])),
                o[5] || (o[5] = pe((n) => z.value = !1, ["tab"]))
              ]
            }, null, 40, ea), [
              [Se, re.value]
            ]),
            re.value ? (u(), m("button", {
              key: 0,
              type: "button",
              class: "combo-clear",
              tabindex: "-1",
              onMousedown: o[6] || (o[6] = H((n) => {
                re.value = "", z.value = !1;
              }, ["prevent"]))
            }, [
              g(h, {
                name: "close",
                size: 12,
                color: "var(--text-dim)"
              })
            ], 32)) : C("", !0),
            s("button", {
              type: "button",
              class: "combo-arrow",
              tabindex: "-1",
              onMousedown: H(De, ["prevent"])
            }, [
              g(h, {
                name: z.value ? "chevronUp" : "chevronDown",
                size: 14,
                color: "var(--text-dim)"
              }, null, 8, ["name"])
            ], 32)
          ]),
          z.value && E.value.length ? (u(), m("div", ta, [
            (u(!0), m(Ae, null, Fe(E.value, (n) => (u(), m("button", {
              key: n.endpoint,
              type: "button",
              class: P(["dropdown-item has-logo", { active: me.value?.endpoint === n.endpoint }]),
              onMousedown: H((M) => qe(n), ["prevent"])
            }, [
              n.icon ? (u(), m("img", {
                key: 0,
                class: "item-logo",
                src: we(n.icon),
                alt: n.label,
                width: "16",
                height: "16",
                onError: (M) => k(M, n.icon)
              }, null, 40, la)) : C("", !0),
              s("span", oa, y(n.label), 1),
              s("span", na, y(n.endpoint), 1),
              me.value?.endpoint === n.endpoint ? (u(), ee(h, {
                key: 1,
                name: "check",
                size: 13,
                color: "var(--primary)",
                class: "item-check"
              })) : C("", !0)
            ], 42, aa))), 128))
          ])) : C("", !0)
        ], 2),
        de.value ? (u(), m("span", sa, y(de.value), 1)) : C("", !0)
      ])) : C("", !0),
      s("div", ia, [
        s("label", ra, [
          G(y(p(c)("endpoint")) + " ", 1),
          o[29] || (o[29] = s("span", { class: "required" }, "*", -1))
        ]),
        s("div", {
          class: P(["combobox", { open: T.value, error: K.value.endpoint }])
        }, [
          s("div", da, [
            ue.value ? (u(), m("img", {
              key: 0,
              class: "field-icon provider-logo",
              src: we(ue.value.icon),
              alt: ue.value.label,
              width: "16",
              height: "16",
              onError: o[7] || (o[7] = (n) => k(n, ue.value.icon))
            }, null, 40, ua)) : (u(), ee(h, {
              key: 1,
              name: "globe",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            })),
            ve(s("input", {
              ref_key: "endpointInputRef",
              ref: se,
              "onUpdate:modelValue": o[8] || (o[8] = (n) => d.value.endpoint = n),
              class: "combo-input",
              placeholder: p(c)("endpointPlaceholder"),
              autocomplete: "off",
              onFocus: o[9] || (o[9] = (n) => T.value = !0),
              onBlur: Me,
              onInput: le,
              onKeydown: [
                o[10] || (o[10] = pe(H((n) => be(Ne.value[0]), ["prevent"]), ["enter"])),
                o[11] || (o[11] = pe(H((n) => T.value = !1, ["stop"]), ["escape"])),
                o[12] || (o[12] = pe((n) => T.value = !1, ["tab"]))
              ]
            }, null, 40, ca), [
              [Se, d.value.endpoint]
            ]),
            d.value.endpoint ? (u(), m("button", {
              key: 2,
              type: "button",
              class: "combo-clear",
              tabindex: "-1",
              onMousedown: o[13] || (o[13] = H((n) => {
                d.value.endpoint = "", T.value = !1;
              }, ["prevent"]))
            }, [
              g(h, {
                name: "close",
                size: 12,
                color: "var(--text-dim)"
              })
            ], 32)) : C("", !0),
            s("button", {
              type: "button",
              class: "combo-arrow",
              tabindex: "-1",
              onMousedown: H(fe, ["prevent"])
            }, [
              g(h, {
                name: T.value ? "chevronUp" : "chevronDown",
                size: 14,
                color: "var(--text-dim)"
              }, null, 8, ["name"])
            ], 32)
          ]),
          T.value && Ne.value.length ? (u(), m("div", va, [
            (u(!0), m(Ae, null, Fe(Ne.value, (n) => (u(), m("button", {
              key: n.url,
              type: "button",
              class: P(["dropdown-item has-logo", { active: d.value.endpoint === n.url }]),
              onMousedown: H((M) => be(n), ["prevent"])
            }, [
              s("img", {
                class: "item-logo",
                src: we(n.icon),
                alt: n.label,
                width: "16",
                height: "16",
                onError: (M) => k(M, n.icon)
              }, null, 40, ma),
              s("span", fa, y(n.label), 1),
              s("span", ha, y(n.url), 1),
              d.value.endpoint === n.url ? (u(), ee(h, {
                key: 0,
                name: "check",
                size: 13,
                color: "var(--primary)",
                class: "item-check"
              })) : C("", !0)
            ], 42, pa))), 128))
          ])) : C("", !0)
        ], 2),
        K.value.endpoint ? (u(), m("span", ya, [
          g(h, {
            name: "alertCircle",
            size: 12,
            color: "var(--error)"
          }),
          G(" " + y(K.value.endpoint), 1)
        ])) : C("", !0)
      ]),
      s("div", ga, [
        s("label", ba, y(p(c)("apiKey")), 1),
        s("div", ka, [
          g(h, {
            name: "key",
            size: 15,
            color: "var(--text-dim)",
            class: "field-icon"
          }),
          ve(s("input", {
            "onUpdate:modelValue": o[14] || (o[14] = (n) => d.value.apiKey = n),
            type: $.value ? "text" : "password",
            class: "text-input has-two-right",
            placeholder: j.value ? p(c)("apiKeyEditPlaceholder") : p(c)("apiKeyPlaceholder"),
            autocomplete: "new-password",
            spellcheck: "false"
          }, null, 8, Aa), [
            [Rt, d.value.apiKey]
          ]),
          ve(s("button", {
            type: "button",
            class: "eye-btn",
            style: { right: "34px" },
            tabindex: "-1",
            onClick: o[15] || (o[15] = (n) => d.value.apiKey = "")
          }, [
            g(h, {
              name: "close",
              size: 12,
              color: "var(--text-dim)"
            })
          ], 512), [
            [vt, d.value.apiKey]
          ]),
          s("button", {
            type: "button",
            class: "eye-btn",
            tabindex: "-1",
            onClick: o[16] || (o[16] = (n) => $.value = !$.value)
          }, [
            g(h, {
              name: $.value ? "eyeOff" : "eye",
              size: 15,
              color: "var(--text-dim)"
            }, null, 8, ["name"])
          ])
        ])
      ]),
      s("div", wa, [
        s("label", Ca, [
          G(y(p(c)("model")) + " ", 1),
          o[30] || (o[30] = s("span", { class: "required" }, "*", -1))
        ]),
        s("div", {
          class: P(["combobox", { open: S.value, error: K.value.modelName }])
        }, [
          s("div", Ma, [
            g(h, {
              name: "cpu",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ve(s("input", {
              ref_key: "modelInputRef",
              ref: ye,
              "onUpdate:modelValue": o[17] || (o[17] = (n) => d.value.modelName = n),
              class: "combo-input",
              placeholder: p(c)("modelPlaceholder"),
              autocomplete: "off",
              onFocus: Qe,
              onBlur: Ye,
              onInput: Ve,
              onKeydown: [
                o[18] || (o[18] = pe(H((n) => Be(ne.value[0]), ["prevent"]), ["enter"])),
                o[19] || (o[19] = pe(H((n) => S.value = !1, ["stop"]), ["escape"])),
                o[20] || (o[20] = pe((n) => S.value = !1, ["tab"]))
              ]
            }, null, 40, xa), [
              [Se, d.value.modelName]
            ]),
            d.value.modelName ? (u(), m("button", {
              key: 0,
              type: "button",
              class: "combo-clear",
              tabindex: "-1",
              onMousedown: o[21] || (o[21] = H((n) => {
                d.value.modelName = "", S.value = !1;
              }, ["prevent"]))
            }, [
              g(h, {
                name: "close",
                size: 12,
                color: "var(--text-dim)"
              })
            ], 32)) : C("", !0),
            d.value.endpoint ? (u(), m("button", {
              key: 1,
              type: "button",
              class: "combo-icon-btn",
              title: p(c)("refreshModels"),
              "aria-label": p(c)("refreshModels"),
              tabindex: "-1",
              disabled: W.value,
              onMousedown: H(Ge, ["prevent"])
            }, [
              g(h, {
                name: "refresh",
                size: 13,
                color: "var(--text-dim)",
                class: P({ spin: W.value })
              }, null, 8, ["class"])
            ], 40, Ia)) : C("", !0),
            s("button", {
              type: "button",
              class: "combo-arrow",
              tabindex: "-1",
              onMousedown: H(je, ["prevent"])
            }, [
              g(h, {
                name: S.value ? "chevronUp" : "chevronDown",
                size: 14,
                color: "var(--text-dim)"
              }, null, 8, ["name"])
            ], 32)
          ]),
          S.value && (ne.value.length || W.value || d.value.endpoint && !te.value.length) ? (u(), m("div", Sa, [
            W.value ? (u(), m("div", Fa, [
              g(h, {
                name: "loader",
                size: 14,
                color: "var(--text-dim)",
                class: "spin"
              }),
              s("span", null, y(p(c)("loadingModels")), 1)
            ])) : ne.value.length ? (u(!0), m(Ae, { key: 2 }, Fe(ne.value, (n) => (u(), m("button", {
              key: n.id,
              type: "button",
              class: P(["dropdown-item", { active: d.value.modelName === n.id }]),
              onMousedown: H((M) => Be(n), ["prevent"])
            }, [
              s("span", Na, y(n.id), 1),
              n.desc ? (u(), m("span", Ra, y(n.desc), 1)) : C("", !0),
              d.value.modelName === n.id ? (u(), ee(h, {
                key: 1,
                name: "check",
                size: 13,
                color: "var(--primary)",
                class: "item-check"
              })) : C("", !0)
            ], 42, Ka))), 128)) : (u(), m("div", Ea, [
              s("span", null, y(p(c)("noModels")), 1)
            ]))
          ])) : C("", !0)
        ], 2),
        K.value.modelName ? (u(), m("span", Pa, [
          g(h, {
            name: "alertCircle",
            size: 12,
            color: "var(--error)"
          }),
          G(" " + y(K.value.modelName), 1)
        ])) : C("", !0)
      ]),
      s("div", Da, [
        s("label", Ta, y(p(c)("displayName")), 1),
        s("div", qa, [
          g(h, {
            name: "tag",
            size: 15,
            color: "var(--text-dim)",
            class: "field-icon"
          }),
          ve(s("input", {
            "onUpdate:modelValue": o[22] || (o[22] = (n) => d.value.displayName = n),
            class: "text-input",
            placeholder: p(c)("displayNamePlaceholder"),
            autocomplete: "off"
          }, null, 8, Ba), [
            [Se, d.value.displayName]
          ]),
          ve(s("button", {
            type: "button",
            class: "eye-btn",
            tabindex: "-1",
            onClick: o[23] || (o[23] = (n) => d.value.displayName = "")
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
      D.value ? (u(), m("div", La, [
        s("p", Ua, y(p(c)("arkUsageHint")), 1),
        s("div", Oa, [
          s("label", Ha, y(p(c)("accessKeyId")), 1),
          s("div", $a, [
            g(h, {
              name: "key",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ve(s("input", {
              "onUpdate:modelValue": o[24] || (o[24] = (n) => d.value.accessKeyId = n),
              class: "text-input",
              placeholder: Q.value,
              autocomplete: "off",
              spellcheck: "false"
            }, null, 8, _a), [
              [Se, d.value.accessKeyId]
            ])
          ])
        ]),
        s("div", za, [
          s("label", Va, y(p(c)("secretAccessKey")), 1),
          s("div", ja, [
            g(h, {
              name: "key",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ve(s("input", {
              "onUpdate:modelValue": o[25] || (o[25] = (n) => d.value.secretAccessKey = n),
              type: "password",
              class: "text-input",
              placeholder: Q.value,
              autocomplete: "new-password",
              spellcheck: "false"
            }, null, 8, Qa), [
              [Se, d.value.secretAccessKey]
            ])
          ])
        ])
      ])) : C("", !0),
      g(Xe, { name: "banner" }, {
        default: Ze(() => [
          x.value ? (u(), m("div", {
            key: 0,
            class: P(["test-banner", x.value.ok ? "ok" : "fail"])
          }, [
            g(h, {
              name: x.value.ok ? "checkCircle" : "xCircle",
              size: 15,
              color: x.value.ok ? "var(--success)" : "var(--error)"
            }, null, 8, ["name", "color"]),
            s("span", null, y(x.value.message), 1)
          ], 2)) : C("", !0)
        ]),
        _: 1
      }),
      s("div", Ya, [
        s("button", {
          type: "button",
          class: "btn btn-ghost",
          onClick: o[26] || (o[26] = (n) => J("cancel"))
        }, y(p(c)("cancel")), 1),
        s("div", Ga, [
          s("button", {
            type: "button",
            class: "btn btn-outline",
            disabled: Y.value,
            onClick: xe
          }, [
            Y.value ? (u(), ee(h, {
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
            G(" " + y(Y.value ? p(c)("testing") : p(c)("test")), 1)
          ], 8, Ja),
          j.value ? C("", !0) : (u(), m("button", {
            key: 0,
            type: "button",
            class: "btn btn-outline",
            disabled: O.value || _.value,
            onClick: o[27] || (o[27] = (n) => Re(!0))
          }, [
            _.value ? (u(), ee(h, {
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
            G(" " + y(_.value ? p(c)("saving") : p(c)("saveAndUse")), 1)
          ], 8, Wa)),
          s("button", {
            type: "button",
            class: "btn btn-primary",
            disabled: O.value || _.value,
            onClick: o[28] || (o[28] = (n) => Re(!1))
          }, [
            O.value ? (u(), ee(h, {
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
            G(" " + y(O.value ? p(c)("saving") : p(c)("save")), 1)
          ], 8, Xa)
        ])
      ])
    ], 4));
  }
}, el = /* @__PURE__ */ tt(Za, [["__scopeId", "data-v-c63b8943"]]), tl = { class: "list-head" }, al = { class: "list-title" }, ll = {
  key: 0,
  class: "count-pill"
}, ol = { class: "head-actions" }, nl = ["aria-checked", "title"], sl = ["disabled"], il = ["disabled"], rl = ["title", "aria-label", "disabled"], dl = ["title", "aria-label", "disabled"], ul = {
  key: 0,
  class: "error-banner"
}, cl = { class: "error-body" }, vl = {
  key: 0,
  class: "error-hint"
}, pl = {
  key: 0,
  class: "list-empty"
}, ml = { class: "empty-title" }, fl = {
  key: 1,
  class: "list-empty"
}, hl = { class: "empty-icon" }, yl = { class: "empty-title" }, gl = { class: "empty-desc" }, bl = ["aria-expanded", "title", "onClick"], kl = { class: "group-title" }, Al = { class: "count-pill" }, wl = { class: "group-hint" }, Cl = {
  key: 0,
  class: "group-empty"
}, Ml = {
  key: 1,
  class: "model-list"
}, xl = ["onDragover", "onDrop"], Il = ["title", "aria-label", "onDragstart"], Sl = { class: "model-logo-box" }, Fl = ["src", "onError"], El = {
  key: 1,
  class: "model-logo-fallback",
  "aria-hidden": "true"
}, Kl = { class: "model-info" }, Nl = { class: "model-name-row" }, Rl = ["title"], Pl = {
  key: 0,
  class: "default-badge"
}, Dl = ["title"], Tl = {
  key: 1,
  class: "status-dot"
}, ql = ["title"], Bl = { class: "model-meta" }, Ll = ["title"], Ul = ["title"], Ol = {
  key: 0,
  class: "model-key"
}, Hl = ["title"], $l = ["title"], _l = { class: "model-actions" }, zl = ["title", "aria-label", "disabled", "onClick"], Vl = ["title", "aria-label", "disabled", "onClick"], jl = ["title", "aria-label", "onClick"], Ql = ["title", "aria-label", "disabled", "onClick"], Yl = ["onClick"], Gl = ["title", "aria-label", "onClick"], Jl = ["aria-label"], Wl = { class: "modal-head" }, Xl = { class: "modal-title" }, Zl = ["title", "aria-label"], eo = { class: "modal-body" }, to = {
  __name: "SavedModelList",
  props: {
    /** Base URL for the API middleware, e.g. '/api/ai-model' */
    apiBase: { type: String, default: "/api/ai-model" },
    /** Current theme: 'dark' | 'light' */
    theme: { type: String, default: "dark" },
    /** UI language: 'zh-CN' | 'en-US' */
    locale: {
      type: String,
      default: Pe,
      validator: (f) => pt.includes(f) || f == null || f === ""
    },
    /** Auto-test connectivity after loading and saving */
    autoTest: { type: Boolean, default: !0 },
    /** Polling interval (ms) for the auto-select switch; 0 disables polling */
    checkInterval: { type: Number, default: 6e4 }
  },
  emits: ["save", "delete", "copy", "import", "export", "set-default", "auto-switch", "test-success", "test-fail", "reorder"],
  setup(f, { expose: L, emit: A }) {
    const w = f, c = A, j = R(() => _e(w.locale)), { t: i } = mt(j), we = R(() => ht(w.theme)), k = b([]), J = b(!1), d = b(!1), D = b(""), Q = b(""), K = b({}), $ = b({}), O = b({}), _ = b({}), Y = b(null), x = b(null), T = b(!1), se = b(!1), ie = b(null), S = b(null);
    let ye = null;
    const q = b(!1);
    let W = null, te = !1;
    const F = b(void 0), z = b(null), Ee = R(
      () => F.value === null ? i("saved.addTitle") : i("saved.editTitle")
    ), re = R(() => {
      const e = /* @__PURE__ */ new Map();
      for (const a of k.value || []) {
        const t = typeof a?.endpoint == "string" ? a.endpoint.trim().replace(/\/+$/, "") : "";
        if (!t) continue;
        const l = at.find((I) => I.url === t), v = e.get(t) || {
          endpoint: t,
          label: l ? i(`provider.${l.id}`) : t,
          icon: l?.icon || ft(t) || "",
          models: []
        };
        typeof a.modelName == "string" && a.modelName && v.models.push(a.modelName), e.set(t, v);
      }
      return Array.from(e.values());
    }), de = R(() => {
      if (F.value === null || F.value === void 0) return null;
      const e = k.value.find((a) => a.id === F.value);
      return e ? {
        id: e.id,
        endpoint: e.endpoint,
        modelName: e.modelName,
        displayName: e.displayName,
        apiKey: "",
        hasAkSk: !!e.hasAkSk
      } : null;
    });
    function Ce(e) {
      return Yt(e.endpoint, w.theme)[_.value[e.id] || 0] || "";
    }
    function ge(e) {
      _.value = { ..._.value, [e.id]: (_.value[e.id] || 0) + 1 };
    }
    function Ke(e) {
      const a = (e.displayName || e.modelName || "").trim();
      return a ? a.charAt(0).toUpperCase() : "?";
    }
    function E(e) {
      return K.value[e] || { state: "untested", message: "" };
    }
    function me(e, a) {
      K.value = { ...K.value, [e]: a };
    }
    function De(e) {
      const a = E(e).latencyMs;
      return typeof a != "number" || !Number.isFinite(a) || a < 0 ? "" : a >= 1e3 ? `${(a / 1e3).toFixed(1)}s` : `${Math.round(a)}ms`;
    }
    function Te(e) {
      const a = E(e).state;
      return i(a === "ok" ? "saved.connected" : a === "fail" ? "saved.failed" : a === "testing" ? "saved.testing" : "saved.untested");
    }
    function qe(e) {
      return E(e).message || Te(e);
    }
    function ue(e) {
      const a = E(e.id).state;
      return a === "ok" ? !0 : a === "testing" ? $.value[e.id] === "ok" : !1;
    }
    const Ne = R(() => [
      {
        key: "available",
        title: i("saved.groupAvailable"),
        hint: i("saved.priorityHint"),
        empty: i("saved.emptyAvailable"),
        models: k.value.filter(ue)
      },
      {
        key: "unavailable",
        title: i("saved.groupUnavailable"),
        hint: i("saved.dragHint"),
        empty: i("saved.emptyUnavailable"),
        models: k.value.filter((e) => !ue(e))
      }
    ]), le = b(null), fe = b(null), be = b(!1), Me = b({ available: !1, unavailable: !0 });
    function ne(e) {
      return !!Me.value[e];
    }
    function Ve(e) {
      Me.value = { ...Me.value, [e]: !Me.value[e] };
    }
    function je(e, a, t) {
      if (be.value) {
        t.preventDefault();
        return;
      }
      le.value = { id: e.id, group: a }, fe.value = null;
      try {
        t.dataTransfer.effectAllowed = "move", t.dataTransfer.setData("text/plain", String(e.id));
        const l = t.currentTarget?.closest?.(".model-card");
        l && t.dataTransfer.setDragImage(l, 24, 24);
      } catch {
      }
    }
    function Be(e, a, t) {
      const l = le.value;
      if (!(!l || l.group !== a)) {
        t.preventDefault();
        try {
          t.dataTransfer.dropEffect = "move";
        } catch {
        }
        fe.value !== e.id && (fe.value = e.id);
      }
    }
    function Qe() {
      le.value = null, fe.value = null;
    }
    function Ye(e, a, t) {
      t.preventDefault();
      const l = le.value;
      le.value = null, fe.value = null, !(!l || l.group !== a || l.id === e.id) && Ge(a, l.id, e.id);
    }
    async function Ge(e, a, t) {
      if (be.value) return;
      const l = k.value, v = l.filter((U) => e === "available" ? ue(U) : !ue(U)).map((U) => U.id), I = v.indexOf(a), V = v.indexOf(t);
      if (I < 0 || V < 0 || I === V) return;
      const Z = v.slice();
      Z.splice(I, 1);
      const B = Z.indexOf(t);
      Z.splice(I < V ? B + 1 : B, 0, a);
      const oe = new Set(v);
      let St = 0;
      const We = l.map((U) => oe.has(U.id) ? Z[St++] : U.id), Ft = l.slice(), Et = new Map(l.map((U) => [U.id, U])), Kt = We.map((U) => Et.get(U)).filter(Boolean);
      k.value = Kt, D.value = "", Q.value = "", be.value = !0;
      try {
        const U = await fetch(`${w.apiBase}/models/reorder`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: We })
        });
        if (!U.ok) {
          const Nt = await U.json().catch(() => ({}));
          throw new Error(Nt.message || `HTTP ${U.status}`);
        }
        c("reorder", { ids: We });
      } catch (U) {
        k.value = Ft, D.value = `${i("saved.reorderFailed")}: ${U.message}`, Q.value = "";
      } finally {
        be.value = !1;
      }
    }
    function he(e) {
      return O.value[e] || { state: "none" };
    }
    function X(e, a) {
      O.value = { ...O.value, [e]: a };
    }
    function ce(e) {
      if (!O.value[e]) return;
      const a = { ...O.value };
      delete a[e], O.value = a;
    }
    function xe(e, a) {
      const t = Number(e);
      if (!Number.isFinite(t)) return "—";
      const l = Math.abs(t) >= 100 ? t.toFixed(0) : t.toFixed(2);
      return a === "CNY" ? `¥${l}` : a === "USD" ? `$${l}` : `${l} ${a || ""}`.trim();
    }
    function Re(e) {
      return e === "five_hour" ? "5h" : e === "weekly" ? i("saved.quotaWeek") : e === "monthly" ? i("saved.quotaMonth") : e;
    }
    function r(e) {
      const a = he(e);
      if (a.state === "ok") {
        const t = a.data || {};
        if (t.kind === "balance" && t.balance)
          return `${i("saved.quotaRemaining")} ${xe(t.balance.amount, t.balance.currency)}`;
        if (t.kind === "usage" && Array.isArray(t.windows) && t.windows.length) {
          const l = t.windows.map((v) => `${Re(v.key)} ${Math.round(v.remainingPercent)}%`);
          return `${i("saved.quotaRemaining")} ${l.join(" · ")}`;
        }
        return "";
      }
      return a.state === "missing" ? i("saved.quotaMissingAkSk") : a.state === "error" ? i("saved.quotaFailed") : "";
    }
    function o(e) {
      const a = he(e);
      if (a.state === "missing" || a.state === "error") return a.message || r(e);
      if (a.state !== "ok") return "";
      const t = a.data || {}, l = [];
      if (t.plan && l.push(t.plan), t.kind === "balance" && t.balance && (l.push(`${i("saved.quotaRemaining")}: ${xe(t.balance.amount, t.balance.currency)}`), t.balance.total != null && l.push(`${i("saved.quotaTotal")}: ${xe(t.balance.total, t.balance.currency)}`), t.balance.used != null && l.push(`${i("saved.quotaUsed")}: ${xe(t.balance.used, t.balance.currency)}`)), t.kind === "usage" && Array.isArray(t.windows))
        for (const v of t.windows) {
          let I = `${Re(v.key)} ${i("saved.quotaRemaining")} ${Math.round(v.remainingPercent)}%`;
          v.resetsAt && (I += ` (${i("saved.quotaResets")} ${new Date(v.resetsAt).toLocaleString()})`), l.push(I);
        }
      return l.join(" · ") || r(e);
    }
    async function n({ autoTest: e = !0 } = {}) {
      J.value = !0, D.value = "", Q.value = "";
      try {
        const a = await fetch(`${w.apiBase}/models/saved`, { cache: "no-store" });
        if (!a.ok) throw new Error(`HTTP ${a.status}`);
        const t = await a.json();
        k.value = Array.isArray(t.models) ? t.models : [];
        const l = new Set(k.value.map((B) => B.id)), v = {};
        for (const [B, oe] of Object.entries(K.value))
          l.has(Number(B)) && (v[B] = oe);
        K.value = v;
        const I = {};
        for (const [B, oe] of Object.entries($.value))
          l.has(Number(B)) && (I[B] = oe);
        $.value = I;
        const V = {};
        for (const B of Object.keys(_.value))
          l.has(Number(B)) && (V[B] = _.value[B]);
        _.value = V;
        const Z = {};
        for (const [B, oe] of Object.entries(O.value))
          l.has(Number(B)) && (Z[B] = oe);
        O.value = Z, e && w.autoTest && k.value.length && await ae(), q.value && await Oe();
      } catch (a) {
        D.value = `${i("saved.loadFailed")}: ${a.message}`, Q.value = i("saved.loadFailedHint");
      } finally {
        J.value = !1;
      }
    }
    async function M(e, { silent: a = !1 } = {}) {
      X(e, { state: "loading" });
      try {
        const t = await fetch(`${w.apiBase}/models/${e}/quota`, { cache: "no-store" }), l = await t.json().catch(() => ({}));
        if (t.status === 404) {
          ce(e);
          return;
        }
        if (!t.ok || l.ok === !1) {
          if (a) {
            ce(e);
            return;
          }
          l.code === "missing_aksk" ? X(e, { state: "missing", message: l.message || "" }) : X(e, { state: "error", message: l.message || `HTTP ${t.status}` });
          return;
        }
        if (!l.supported) {
          ce(e);
          return;
        }
        X(e, { state: "ok", data: l });
      } catch (t) {
        if (a) {
          ce(e);
          return;
        }
        X(e, { state: "error", message: t.message });
      }
    }
    async function N(e) {
      if (E(e).state !== "testing") {
        me(e, { state: "testing", message: "" });
        try {
          const a = await fetch(`${w.apiBase}/models/${e}/test`, { method: "POST" }), t = await a.json().catch(() => ({}));
          if (a.ok && t.ok)
            me(e, { state: "ok", message: t.message || i("okDefault"), latencyMs: t.latencyMs }), $.value = { ...$.value, [e]: "ok" }, M(e), c("test-success", { id: e, ...t });
          else {
            const l = t.message || "";
            me(e, { state: "fail", message: l || i("failDefault"), latencyMs: t.latencyMs }), $.value = { ...$.value, [e]: "fail" }, /429|限流|额度/.test(l) ? M(e, { silent: !0 }) : ce(e), c("test-fail", { id: e, ...t });
          }
        } catch (a) {
          me(e, { state: "fail", message: `${i("networkError")}: ${a.message}` }), $.value = { ...$.value, [e]: "fail" }, ce(e), c("test-fail", { id: e, message: a.message });
        }
        await Oe();
      }
    }
    async function ae() {
      if (!(d.value || !k.value.length)) {
        d.value = !0;
        try {
          await Promise.all(k.value.map((e) => N(e.id))), await Oe();
        } finally {
          d.value = !1;
        }
      }
    }
    async function Ie(e) {
      if (Y.value == null) {
        Y.value = e.id, D.value = "", Q.value = "";
        try {
          const a = await fetch(`${w.apiBase}/models/${e.id}/default`, { method: "POST" });
          if (!a.ok) {
            const t = await a.json().catch(() => ({}));
            throw new Error(t.message || `HTTP ${a.status}`);
          }
          k.value = k.value.map((t) => ({ ...t, isDefault: t.id === e.id })), c("set-default", { id: e.id, model: { ...e, isDefault: !0 } });
        } catch (a) {
          D.value = `${i("saved.updateFailed")}: ${a.message}`;
        } finally {
          Y.value = null;
        }
      }
    }
    async function yt(e) {
      if (!(x.value != null || Y.value != null)) {
        x.value = e.id, D.value = "", Q.value = "";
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
          const l = await t.json(), v = l.id ?? l.model?.id, I = K.value[e.id], V = O.value[e.id];
          await n({ autoTest: !1 }), v != null && I && I.state !== "testing" ? (me(v, I), (I.state === "ok" || I.state === "fail") && ($.value = { ...$.value, [v]: I.state })) : w.autoTest && v != null && N(v), v != null && V && V.state !== "loading" && X(v, V), c("copy", { fromId: e.id, id: v, model: l.model || { id: v } });
        } catch (a) {
          D.value = `${i("saved.updateFailed")}: ${a.message}`;
        } finally {
          x.value = null;
        }
      }
    }
    async function gt() {
      if (!(T.value || !k.value.length)) {
        T.value = !0, D.value = "", Q.value = "";
        try {
          const e = await fetch(`${w.apiBase}/models/export`, { cache: "no-store" });
          if (!e.ok) {
            const V = await e.json().catch(() => ({}));
            throw new Error(V.message || `HTTP ${e.status}`);
          }
          const a = await e.json(), t = new Blob([JSON.stringify(a, null, 2)], { type: "application/json" }), l = URL.createObjectURL(t), v = document.createElement("a"), I = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:T]/g, "").slice(0, 14);
          v.href = l, v.download = `ai-model-form-${I}.json`, document.body.appendChild(v), v.click(), v.remove(), setTimeout(() => URL.revokeObjectURL(l), 1e3), c("export", { count: Array.isArray(a.models) ? a.models.length : k.value.length });
        } catch (e) {
          D.value = `${i("saved.updateFailed")}: ${e.message}`;
        } finally {
          T.value = !1;
        }
      }
    }
    function bt() {
      se.value || ie.value?.click();
    }
    async function kt(e) {
      const a = e.target, t = a.files && a.files[0];
      if (a.value = "", !t) return;
      se.value = !0, D.value = "", Q.value = "";
      const l = new Set(k.value.map((v) => v.id));
      try {
        let v;
        try {
          v = JSON.parse(await t.text());
        } catch {
          throw new Error(i("saved.importInvalidJson"));
        }
        const I = Array.isArray(v) ? v : v?.models;
        if (!Array.isArray(I)) throw new Error(i("saved.importInvalidFormat"));
        const V = await fetch(`${w.apiBase}/models/import`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ models: I })
        }), Z = await V.json().catch(() => ({}));
        if (!V.ok) throw new Error(Z.message || `HTTP ${V.status}`);
        await n({ autoTest: !1 });
        const B = Z.imported ?? 0;
        c("import", { imported: B, skipped: Z.skipped ?? 0 }), B ? w.autoTest && k.value.filter((oe) => !l.has(oe.id)).forEach((oe) => N(oe.id)) : D.value = i("saved.importNothing");
      } catch (v) {
        D.value = `${i("saved.importFailed")}: ${v.message}`;
      } finally {
        se.value = !1;
      }
    }
    function At(e) {
      S.value = e, clearTimeout(ye), ye = setTimeout(() => {
        S.value === e && (S.value = null);
      }, 3e3);
    }
    async function wt(e) {
      clearTimeout(ye), S.value = null, Y.value = e, D.value = "", Q.value = "";
      try {
        const a = await fetch(`${w.apiBase}/models/${e}`, { method: "DELETE" });
        if (!a.ok) {
          const t = await a.json().catch(() => ({}));
          throw new Error(t.message || `HTTP ${a.status}`);
        }
        F.value === e && (F.value = void 0), c("delete", { id: e }), await n({ autoTest: !1 });
      } catch (a) {
        D.value = `${i("saved.updateFailed")}: ${a.message}`;
      } finally {
        Y.value = null;
      }
    }
    function lt() {
      qt(() => z.value?.focus?.());
    }
    function ot() {
      S.value = null, F.value = null, lt();
    }
    function Ct(e) {
      S.value = null, F.value = e.id, lt();
    }
    function Le() {
      F.value = void 0;
    }
    async function Mt(e) {
      const a = F.value !== null && F.value !== void 0;
      F.value = void 0, c("save", { ...e, isEdit: a }), await n({ autoTest: !1 }), w.autoTest && e.id != null && N(e.id);
    }
    function nt() {
      return `ai-model-form-auto-select:${w.apiBase}`;
    }
    function st() {
      try {
        q.value = localStorage.getItem(nt()) !== "0";
      } catch {
        q.value = !0;
      }
    }
    function xt() {
      try {
        localStorage.setItem(nt(), q.value ? "1" : "0");
      } catch {
      }
    }
    function Je() {
      W && (clearInterval(W), W = null);
    }
    function Ue() {
      Je();
      const e = Number(w.checkInterval);
      !q.value || !(e > 0) || (W = setInterval(() => {
        it();
      }, e));
    }
    function It() {
      q.value = !q.value, xt(), q.value ? (Ue(), it()) : Je();
    }
    async function Oe() {
      if (!q.value || te) return;
      const e = k.value.find((t) => t.isDefault);
      if (!e || E(e.id).state !== "fail") return;
      const a = k.value.find((t) => t.id !== e.id && E(t.id).state === "ok");
      if (a) {
        te = !0;
        try {
          if (!(await fetch(`${w.apiBase}/models/${a.id}/default`, { method: "POST" })).ok) return;
          k.value = k.value.map((v) => ({ ...v, isDefault: v.id === a.id }));
          const l = { ...a, isDefault: !0 };
          c("set-default", { id: a.id, model: l, auto: !0 }), c("auto-switch", { from: e, to: l });
        } catch {
        } finally {
          te = !1;
        }
      }
    }
    async function it() {
      if (!q.value || te || !k.value.length) return;
      const e = k.value.find((t) => t.isDefault);
      if (!e || E(e.id).state === "testing" || (await N(e.id), E(e.id).state === "ok") || k.value.find((t) => t.isDefault)?.id !== e.id) return;
      const a = k.value.filter((t) => t.id !== e.id);
      a.length && (await Promise.all(a.map((t) => N(t.id))), await Oe());
    }
    let rt = "", dt = !1;
    function ut(e) {
      typeof document > "u" || e === dt || (e ? (rt = document.body.style.overflow, document.body.style.overflow = "hidden") : document.body.style.overflow = rt, dt = e);
    }
    function ct(e) {
      e.key === "Escape" && F.value !== void 0 && (e.preventDefault(), Le());
    }
    return ke(F, (e) => ut(e !== void 0)), ke(() => w.apiBase, () => {
      k.value = [], K.value = {}, O.value = {}, _.value = {}, F.value = void 0, st(), Ue(), n();
    }), ke(() => w.theme, () => {
      _.value = {};
    }), ke(() => w.checkInterval, () => {
      q.value && Ue();
    }), Pt(() => {
      st(), n(), Ue(), window.addEventListener("keydown", ct);
    }), Dt(() => {
      clearTimeout(ye), Je(), ut(!1), window.removeEventListener("keydown", ct);
    }), L({ refresh: n, testAll: ae }), (e, a) => (u(), m("div", {
      class: "saved-wrap",
      style: He(we.value)
    }, [
      s("div", tl, [
        s("div", al, [
          g(h, {
            name: "server",
            size: 16,
            color: "var(--text-dim)"
          }),
          s("span", null, y(p(i)("saved.title")), 1),
          k.value.length ? (u(), m("span", ll, y(k.value.length), 1)) : C("", !0)
        ]),
        s("div", ol, [
          s("button", {
            type: "button",
            role: "switch",
            class: P(["auto-select", { on: q.value }]),
            "aria-checked": q.value,
            title: p(i)("saved.autoSelectHint"),
            onClick: It
          }, [
            a[3] || (a[3] = s("span", { class: "switch" }, [
              s("span", { class: "switch-thumb" })
            ], -1)),
            s("span", null, y(p(i)("saved.autoSelect")), 1)
          ], 10, nl),
          k.value.length ? (u(), m("button", {
            key: 0,
            type: "button",
            class: "btn btn-outline btn-sm",
            disabled: d.value,
            onClick: ae
          }, [
            g(h, {
              name: d.value ? "loader" : "zap",
              size: 13,
              color: "currentColor",
              class: P({ spin: d.value })
            }, null, 8, ["name", "class"]),
            G(" " + y(d.value ? p(i)("saved.testingAll") : p(i)("saved.testAll")), 1)
          ], 8, sl)) : C("", !0),
          s("button", {
            type: "button",
            class: "btn btn-outline btn-sm",
            disabled: J.value,
            onClick: a[0] || (a[0] = (t) => n())
          }, [
            g(h, {
              name: J.value ? "loader" : "refresh",
              size: 13,
              color: "currentColor",
              class: P({ spin: J.value })
            }, null, 8, ["name", "class"]),
            G(" " + y(p(i)("saved.refresh")), 1)
          ], 8, il),
          s("button", {
            type: "button",
            class: "btn btn-outline btn-sm btn-icon",
            title: p(i)("saved.import"),
            "aria-label": p(i)("saved.import"),
            disabled: se.value,
            onClick: bt
          }, [
            g(h, {
              name: se.value ? "loader" : "upload",
              size: 13,
              color: "currentColor",
              class: P({ spin: se.value })
            }, null, 8, ["name", "class"])
          ], 8, rl),
          s("button", {
            type: "button",
            class: "btn btn-outline btn-sm btn-icon",
            title: p(i)("saved.export"),
            "aria-label": p(i)("saved.export"),
            disabled: T.value || !k.value.length,
            onClick: gt
          }, [
            g(h, {
              name: T.value ? "loader" : "download",
              size: 13,
              color: "currentColor",
              class: P({ spin: T.value })
            }, null, 8, ["name", "class"])
          ], 8, dl),
          s("button", {
            type: "button",
            class: "btn btn-primary btn-sm",
            onClick: ot
          }, [
            g(h, {
              name: "plus",
              size: 13,
              color: "currentColor"
            }),
            G(" " + y(p(i)("saved.add")), 1)
          ])
        ])
      ]),
      s("input", {
        ref_key: "fileInputRef",
        ref: ie,
        type: "file",
        accept: ".json,application/json",
        class: "file-input",
        onChange: kt
      }, null, 544),
      g(Xe, { name: "banner" }, {
        default: Ze(() => [
          D.value ? (u(), m("div", ul, [
            g(h, {
              name: "alertCircle",
              size: 14,
              color: "var(--error)",
              class: "error-icon"
            }),
            s("div", cl, [
              s("span", null, y(D.value), 1),
              Q.value ? (u(), m("span", vl, y(Q.value), 1)) : C("", !0)
            ])
          ])) : C("", !0)
        ]),
        _: 1
      }),
      J.value && !k.value.length ? (u(), m("div", pl, [
        g(h, {
          name: "loader",
          size: 18,
          color: "var(--text-muted)",
          class: "spin"
        }),
        s("p", ml, y(p(i)("saved.loading")), 1)
      ])) : k.value.length ? (u(!0), m(Ae, { key: 2 }, Fe(Ne.value, (t) => (u(), m("section", {
        key: t.key,
        class: P(["model-group", `model-group--${t.key}`])
      }, [
        s("button", {
          type: "button",
          class: P(["group-head", { "is-collapsed": ne(t.key) }]),
          "aria-expanded": !ne(t.key),
          title: ne(t.key) ? p(i)("saved.expand") : p(i)("saved.collapse"),
          onClick: (l) => Ve(t.key)
        }, [
          g(h, {
            name: ne(t.key) ? "chevronRight" : "chevronDown",
            size: 12,
            color: "currentColor",
            class: "group-chevron"
          }, null, 8, ["name"]),
          a[4] || (a[4] = s("span", {
            class: "group-dot",
            "aria-hidden": "true"
          }, null, -1)),
          s("span", kl, y(t.title), 1),
          s("span", Al, y(t.models.length), 1),
          s("span", wl, y(t.hint), 1)
        ], 10, bl),
        ne(t.key) ? C("", !0) : (u(), m(Ae, { key: 0 }, [
          t.models.length ? (u(), m("div", Ml, [
            (u(!0), m(Ae, null, Fe(t.models, (l) => (u(), m("div", {
              key: l.id,
              class: P(["model-card", {
                "is-default": l.isDefault,
                "is-dragging": le.value && le.value.id === l.id,
                "is-drag-over": fe.value === l.id && le.value && le.value.id !== l.id
              }]),
              onDragover: (v) => Be(l, t.key, v),
              onDrop: (v) => Ye(l, t.key, v)
            }, [
              s("span", {
                class: "drag-handle",
                draggable: "true",
                role: "button",
                title: p(i)("saved.dragHint"),
                "aria-label": p(i)("saved.dragHint"),
                onDragstart: (v) => je(l, t.key, v),
                onDragend: Qe
              }, [
                g(h, {
                  name: "grip",
                  size: 14,
                  color: "currentColor"
                })
              ], 40, Il),
              s("div", Sl, [
                Ce(l) ? (u(), m("img", {
                  key: 0,
                  class: "model-logo",
                  src: Ce(l),
                  alt: "",
                  width: "22",
                  height: "22",
                  onError: (v) => ge(l)
                }, null, 40, Fl)) : (u(), m("span", El, y(Ke(l)), 1))
              ]),
              s("div", Kl, [
                s("div", Nl, [
                  s("span", {
                    class: "model-name",
                    title: l.displayName || l.modelName
                  }, y(l.displayName || l.modelName), 9, Rl),
                  l.isDefault ? (u(), m("span", Pl, [
                    g(h, {
                      name: "star",
                      size: 10,
                      color: "currentColor"
                    }),
                    G(" " + y(p(i)("saved.default")), 1)
                  ])) : C("", !0),
                  s("span", {
                    class: P(["status-pill", `is-${E(l.id).state}`]),
                    title: qe(l.id)
                  }, [
                    E(l.id).state === "testing" ? (u(), ee(h, {
                      key: 0,
                      name: "loader",
                      size: 10,
                      color: "currentColor",
                      class: "spin"
                    })) : (u(), m("span", Tl)),
                    G(" " + y(Te(l.id)) + " ", 1),
                    De(l.id) ? (u(), m("span", {
                      key: 2,
                      class: "status-latency",
                      title: p(i)("saved.latencyHint")
                    }, y(De(l.id)), 9, ql)) : C("", !0)
                  ], 10, Dl)
                ]),
                s("div", Bl, [
                  s("span", {
                    class: "meta-model",
                    title: l.modelName
                  }, y(l.modelName), 9, Ll),
                  a[5] || (a[5] = s("span", { class: "meta-dot" }, null, -1)),
                  s("span", {
                    class: "meta-endpoint",
                    title: l.endpoint
                  }, y(l.endpoint), 9, Ul)
                ]),
                l.apiKeyMasked ? (u(), m("div", Ol, [
                  g(h, {
                    name: "key",
                    size: 11,
                    color: "var(--text-muted)"
                  }),
                  s("span", null, y(l.apiKeyMasked), 1)
                ])) : C("", !0),
                r(l.id) ? (u(), m("div", {
                  key: 1,
                  class: P(["model-quota", `is-${he(l.id).state}`]),
                  title: o(l.id)
                }, [
                  g(h, {
                    name: "wallet",
                    size: 11,
                    color: "currentColor"
                  }),
                  s("span", null, y(r(l.id)), 1)
                ], 10, Hl)) : C("", !0),
                E(l.id).state === "fail" && E(l.id).message ? (u(), m("div", {
                  key: 2,
                  class: "status-msg",
                  title: E(l.id).message
                }, y(E(l.id).message), 9, $l)) : C("", !0)
              ]),
              s("div", _l, [
                l.isDefault ? C("", !0) : (u(), m("button", {
                  key: 0,
                  type: "button",
                  class: "icon-btn",
                  title: p(i)("saved.setDefault"),
                  "aria-label": p(i)("saved.setDefault"),
                  disabled: Y.value === l.id,
                  onClick: (v) => Ie(l)
                }, [
                  g(h, {
                    name: "star",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, zl)),
                s("button", {
                  type: "button",
                  class: "icon-btn",
                  title: p(i)("saved.test"),
                  "aria-label": p(i)("saved.test"),
                  disabled: E(l.id).state === "testing",
                  onClick: (v) => N(l.id)
                }, [
                  g(h, {
                    name: E(l.id).state === "testing" ? "loader" : "zap",
                    size: 14,
                    color: "currentColor",
                    class: P({ spin: E(l.id).state === "testing" })
                  }, null, 8, ["name", "class"])
                ], 8, Vl),
                s("button", {
                  type: "button",
                  class: "icon-btn",
                  title: p(i)("saved.edit"),
                  "aria-label": p(i)("saved.edit"),
                  onClick: (v) => Ct(l)
                }, [
                  g(h, {
                    name: "edit",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, jl),
                s("button", {
                  type: "button",
                  class: "icon-btn",
                  title: p(i)("saved.copy"),
                  "aria-label": p(i)("saved.copy"),
                  disabled: x.value === l.id || Y.value === l.id,
                  onClick: (v) => yt(l)
                }, [
                  g(h, {
                    name: x.value === l.id ? "loader" : "copy",
                    size: 14,
                    color: "currentColor",
                    class: P({ spin: x.value === l.id })
                  }, null, 8, ["name", "class"])
                ], 8, Ql),
                S.value === l.id ? (u(), m("button", {
                  key: 1,
                  type: "button",
                  class: "confirm-btn",
                  onClick: (v) => wt(l.id)
                }, y(p(i)("saved.confirmDelete")), 9, Yl)) : (u(), m("button", {
                  key: 2,
                  type: "button",
                  class: "icon-btn danger",
                  title: p(i)("saved.delete"),
                  "aria-label": p(i)("saved.delete"),
                  onClick: (v) => At(l.id)
                }, [
                  g(h, {
                    name: "trash",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, Gl))
              ])
            ], 42, xl))), 128))
          ])) : (u(), m("div", Cl, y(t.empty), 1))
        ], 64))
      ], 2))), 128)) : (u(), m("div", fl, [
        s("div", hl, [
          g(h, {
            name: "cpu",
            size: 22,
            color: "var(--text-muted)"
          })
        ]),
        s("p", yl, y(p(i)("saved.empty")), 1),
        s("p", gl, y(p(i)("saved.emptyHint")), 1),
        s("button", {
          type: "button",
          class: "btn btn-primary btn-sm",
          onClick: ot
        }, [
          g(h, {
            name: "plus",
            size: 13,
            color: "currentColor"
          }),
          G(" " + y(p(i)("saved.add")), 1)
        ])
      ])),
      (u(), ee(Tt, { to: "body" }, [
        g(Xe, { name: "modal" }, {
          default: Ze(() => [
            F.value !== void 0 ? (u(), m("div", {
              key: 0,
              class: "modal-overlay",
              style: He(we.value),
              onMousedown: H(Le, ["self"])
            }, [
              s("div", {
                ref_key: "modalRef",
                ref: z,
                class: "modal-card",
                role: "dialog",
                "aria-modal": "true",
                "aria-label": Ee.value,
                tabindex: "-1"
              }, [
                s("div", Wl, [
                  s("span", Xl, [
                    g(h, {
                      name: F.value === null ? "plus" : "edit",
                      size: 15,
                      color: "var(--text-dim)"
                    }, null, 8, ["name"]),
                    G(" " + y(Ee.value), 1)
                  ]),
                  s("button", {
                    type: "button",
                    class: "icon-btn",
                    title: p(i)("saved.close"),
                    "aria-label": p(i)("saved.close"),
                    onClick: Le
                  }, [
                    g(h, {
                      name: "close",
                      size: 15,
                      color: "currentColor"
                    })
                  ], 8, Zl)
                ]),
                s("div", eo, [
                  (u(), ee(el, {
                    key: F.value ?? "__new__",
                    "api-base": f.apiBase,
                    initial: de.value,
                    theme: f.theme,
                    locale: f.locale,
                    "saved-models": k.value,
                    "saved-providers": re.value,
                    onSave: Mt,
                    onCancel: Le,
                    onTestSuccess: a[1] || (a[1] = (t) => c("test-success", t)),
                    onTestFail: a[2] || (a[2] = (t) => c("test-fail", t))
                  }, null, 8, ["api-base", "initial", "theme", "locale", "saved-models", "saved-providers"]))
                ])
              ], 8, Jl)
            ], 36)) : C("", !0)
          ]),
          _: 1
        })
      ]))
    ], 4));
  }
}, lo = /* @__PURE__ */ tt(to, [["__scopeId", "data-v-a56c1582"]]);
export {
  el as AddModelForm,
  lo as SavedModelList,
  h as SvgIcon,
  Bt as icons
};
