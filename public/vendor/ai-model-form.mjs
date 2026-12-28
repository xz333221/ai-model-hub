import { computed as D, openBlock as u, createElementBlock as f, normalizeStyle as _e, normalizeClass as q, Fragment as xe, renderList as Ne, ref as A, watch as we, createElementVNode as n, toDisplayString as g, unref as p, createVNode as b, withDirectives as ue, withKeys as ce, withModifiers as _, vModelText as Fe, createCommentVNode as x, createBlock as te, createTextVNode as W, vModelDynamic as $t, vShow as yt, Transition as lt, withCtx as nt, onMounted as Bt, onBeforeUnmount as Ot, Teleport as Ut, nextTick as _t } from "/vendor/vue.esm-browser.prod.js";
const Ht = {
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
}, st = (v, I) => {
  const y = v.__vccOpts || v;
  for (const [k, c] of I)
    y[k] = c;
  return y;
}, zt = ["width", "height", "stroke", "stroke-width"], jt = ["d"], Vt = {
  __name: "SvgIcon",
  props: {
    name: { type: String, required: !0 },
    size: { type: [Number, String], default: 16 },
    color: { type: String, default: null },
    strokeWidth: { type: [Number, String], default: 1.75 },
    className: { type: String, default: "" },
    style: { type: [String, Object], default: null }
  },
  setup(v) {
    const I = v, y = D(() => Ht[I.name] ?? ["M12 12m-1 0a1 1 0 1 0 2 0 1 1 0 0 0-2 0"]);
    return (k, c) => (u(), f("svg", {
      width: v.size,
      height: v.size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: v.color || "currentColor",
      "stroke-width": v.strokeWidth,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      class: q(["svg-icon", v.className]),
      style: _e(v.style),
      "aria-hidden": "true"
    }, [
      (u(!0), f(xe, null, Ne(y.value, (Q, i) => (u(), f("path", {
        key: i,
        d: Q
      }, null, 8, jt))), 128))
    ], 14, zt));
  }
}, h = /* @__PURE__ */ st(Vt, [["__scopeId", "data-v-457c6c21"]]), Qt = {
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
  // Providers — 28 built-in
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
    opendesign: "OpenDesign (AMR)",
    workbuddy: "WorkBuddy (本地)"
  }
}, Yt = {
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
  // Providers — 28 built-in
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
    opendesign: "OpenDesign (AMR)",
    workbuddy: "WorkBuddy (local)"
  }
}, He = {
  "zh-CN": Qt,
  "en-US": Yt
}, kt = Object.keys(He), Te = "zh-CN";
function ze(v) {
  return v && He[v] ? v : Te;
}
function At(v) {
  const I = D(() => He[ze(v.value)] || He[Te]);
  function y(k) {
    const c = k.split(".");
    let Q = I.value;
    for (const i of c) {
      if (Q == null) return k;
      Q = Q[i];
    }
    return Q ?? k;
  }
  return { t: y, locale: D(() => ze(v.value)) };
}
const it = [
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
  { id: "aliyun-token-plan", url: "https://token-plan.cn-beijing.maas.aliyuncs.com/compatible-mode/v1", icon: "bailian-color" },
  // 阿里云百炼 Coding Plan（旧版按次套餐）：同样是 sk-sp- 专属 Key + 专属地址。
  { id: "aliyun-coding-plan", url: "https://coding.dashscope.aliyuncs.com/v1", icon: "bailian-color" },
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
  { id: "ollama", url: "http://localhost:11434/v1", icon: "ollama" },
  // WorkBuddy 本地桥：只监听本机回环，默认端口 39320，OpenAI 兼容接口，Key 用桥自己的本地 Key。
  { id: "workbuddy", url: "http://127.0.0.1:39320/v1", icon: "workbuddy-color" }
], Gt = [
  "https://cdn.jsdelivr.net/npm/@lobehub/icons-static-png",
  "https://unpkg.com/@lobehub/icons-static-png",
  "https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files"
], Wt = "data:image/png;base64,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", Jt = "data:image/png;base64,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", Xt = "M41 0.726562C76.5753 0.726562 82 6.15121 82 41.7266C82 77.3019 76.5753 82.7266 41 82.7266C5.42465 82.7266 0 77.3019 0 41.7266C0 6.15121 5.42465 0.726562 41 0.726562ZM40.8906 16.4258C26.9164 16.4258 15.5879 27.7543 15.5879 41.7285C15.5879 46.7757 15.5879 58.0219 15.5879 63.665C15.588 65.5281 17.091 67.0312 18.9541 67.0312H40.8906C54.8647 67.0311 66.1932 55.7026 66.1934 41.7285C66.1934 27.7544 54.8647 16.4259 40.8906 16.4258ZM40.8906 21.4863C52.0699 21.4864 61.1328 30.5492 61.1328 41.7285C61.1327 52.9078 52.0699 61.9706 40.8906 61.9707C29.7113 61.9707 20.6485 52.9078 20.6484 41.7285C20.6484 30.5491 29.7113 21.4863 40.8906 21.4863ZM32.6445 32.2549C31.9921 32.0027 31.3503 32.6469 31.5996 33.3037L39.3145 53.6045C39.6345 54.4468 40.877 54.2162 40.877 53.3145V41.6836H52.665C53.5605 41.6836 53.7908 40.4368 52.9551 40.1133L32.6445 32.2549Z";
function Zt(v) {
  const y = `<svg width="82" height="82" viewBox="0 0.726562 82 82" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="${Xt}" fill="${v === "light" ? "#26251E" : "#E8E6E1"}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(y)}`;
}
function je(v, I = "dark") {
  if (!v) return [];
  if (v === "agnes") return [Wt];
  if (v === "agnes-cn") return [Jt];
  if (v === "opendesign") return [Zt(I)];
  const y = v.endsWith("-color") ? "dark" : I;
  return Gt.map((k) => `${k}/${y}/${v}.png`);
}
const Ve = {};
for (const v of it)
  try {
    Ve[new URL(v.url).hostname.toLowerCase()] = v.icon;
  } catch {
  }
Ve["api.minimax.chat"] = "minimax-color";
const ea = {
  39320: "workbuddy-color",
  11434: "ollama"
};
function Qe(v) {
  if (typeof v != "string" || !v.trim()) return "";
  let I;
  try {
    I = new URL(v.trim());
  } catch {
    return "";
  }
  const y = I.hostname.toLowerCase();
  return y === "127.0.0.1" || y === "localhost" ? ea[I.port] || "" : Ve[y] ? Ve[y] : y.endsWith(".maas.aliyuncs.com") ? "bailian-color" : "";
}
function ta(v, I = "dark") {
  return je(Qe(v), I);
}
const P = "(?:^|[^a-z0-9])", aa = [
  [new RegExp(`${P}deepseek`, "i"), "deepseek-color"],
  [new RegExp(`${P}(?:qwen|qwq)`, "i"), "qwen-color"],
  [new RegExp(`${P}(?:tencent-hy|hunyuan|hy)`, "i"), "hunyuan-color"],
  [new RegExp(`${P}(?:minimax|abab)`, "i"), "minimax-color"],
  [new RegExp(`${P}(?:chatglm|glm)`, "i"), "chatglm-color"],
  [new RegExp(`${P}(?:moonshot|kimi)`, "i"), "kimi-color"],
  [new RegExp(`${P}(?:seedream|seedance|doubao|seed)`, "i"), "doubao-color"],
  [new RegExp(`${P}(?:ernie|wenxin)`, "i"), "wenxin-color"],
  [new RegExp(`${P}yi(?=$|[^a-z0-9])`, "i"), "yi-color"],
  [new RegExp(`${P}mimo`, "i"), "xiaomimimo"],
  [new RegExp(`${P}(?:llama|meta-)`, "i"), "meta-color"],
  [new RegExp(`${P}mistral`, "i"), "mistral-color"],
  [new RegExp(`${P}gemini`, "i"), "gemini-color"],
  [new RegExp(`${P}claude`, "i"), "claude-color"],
  [new RegExp(`${P}(?:gpt|chatgpt|codex)`, "i"), "openai"],
  [new RegExp(`${P}o[134](?=$|[^a-z0-9])`, "i"), "openai"],
  [new RegExp(`${P}grok`, "i"), "grok"],
  [new RegExp(`${P}(?:stepfun|step(?=$|[^a-z0-9]))`, "i"), "stepfun-color"],
  [new RegExp(`${P}spark`, "i"), "spark-color"],
  [new RegExp(`${P}internlm`, "i"), "internlm-color"],
  [new RegExp(`${P}baichuan`, "i"), "baichuan-color"]
];
function oa(v, I = "") {
  if (typeof v != "string" || !v.trim()) return "";
  const y = v.trim().toLowerCase();
  if (/agnes/.test(y)) {
    const k = Qe(I);
    return k === "agnes-cn" || k === "agnes" ? k : /agnes-ai\.cn/i.test(String(I || "")) ? "agnes-cn" : "agnes";
  }
  for (const [k, c] of aa)
    if (k.test(y)) return c;
  return "";
}
function bt(v, I = "dark", y = "") {
  return je(oa(v, y), I);
}
const la = {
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
}, na = {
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
function wt(v) {
  return v === "light" ? na : la;
}
const sa = {
  key: 0,
  class: "field"
}, ia = { class: "field-label" }, ra = { class: "combo-input-row" }, da = ["placeholder"], ua = {
  key: 0,
  class: "dropdown"
}, ca = ["onMousedown"], va = ["src", "alt", "onError"], pa = { class: "item-label" }, ma = { class: "item-url" }, fa = {
  key: 0,
  class: "field-hint"
}, ha = { class: "field" }, ga = { class: "field-label" }, ya = { class: "combo-input-row" }, ba = ["src", "alt"], ka = ["placeholder"], Aa = {
  key: 0,
  class: "dropdown"
}, wa = ["onMousedown"], xa = ["src", "alt", "onError"], Ca = { class: "item-label" }, Ma = { class: "item-url" }, Ia = {
  key: 0,
  class: "field-error"
}, Sa = { class: "field" }, Ea = { class: "field-label" }, Ra = { class: "input-wrap" }, Fa = ["type", "placeholder"], Na = { class: "field" }, Ka = { class: "field-label" }, Pa = { class: "combo-input-row" }, Da = ["placeholder"], qa = ["title", "aria-label", "disabled"], Ta = {
  key: 0,
  class: "dropdown"
}, La = {
  key: 0,
  class: "dropdown-loading"
}, $a = {
  key: 1,
  class: "dropdown-loading"
}, Ba = ["onMousedown"], Oa = { class: "item-label" }, Ua = {
  key: 0,
  class: "item-url"
}, _a = {
  key: 0,
  class: "field-error"
}, Ha = { class: "field" }, za = { class: "field-label" }, ja = { class: "input-wrap" }, Va = ["placeholder"], Qa = {
  key: 1,
  class: "ark-usage"
}, Ya = { class: "ark-usage-hint" }, Ga = { class: "field" }, Wa = { class: "field-label" }, Ja = { class: "input-wrap" }, Xa = ["placeholder"], Za = { class: "field" }, eo = { class: "field-label" }, to = { class: "input-wrap" }, ao = ["placeholder"], oo = { class: "actions" }, lo = { class: "actions-right" }, no = ["disabled"], so = ["disabled"], io = ["disabled"], ro = {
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
      default: Te,
      validator: (v) => kt.includes(v) || v == null || v === ""
    }
  },
  emits: ["save", "cancel", "test-success", "test-fail"],
  setup(v, { emit: I }) {
    const y = v, k = D(() => ze(y.locale)), { t: c } = At(k), Q = D(() => y.initial?.id != null), i = D(() => wt(y.theme));
    function Ce(r) {
      return je(r, y.theme)[0] || "";
    }
    function w(r, l) {
      const s = r.target, M = je(l, y.theme), $ = Number(s.dataset.candidate || 0) + 1;
      $ < M.length ? (s.dataset.candidate = String($), s.src = M[$]) : s.style.display = "none";
    }
    const J = I, d = A({
      endpoint: y.initial?.endpoint ?? "",
      modelName: y.initial?.modelName ?? "",
      displayName: y.initial?.displayName ?? "",
      apiKey: y.initial?.apiKey ?? "",
      accessKeyId: y.initial?.accessKeyId ?? "",
      secretAccessKey: y.initial?.secretAccessKey ?? ""
    }), T = D(
      () => /volces\.com\/api\/(plan|coding)/i.test(d.value.endpoint.trim())
    ), Y = D(
      () => Q.value && y.initial?.hasAkSk ? c("akskEditPlaceholder") : c("akskPlaceholder")
    ), N = A({ endpoint: "", modelName: "" }), H = A(!1), O = A(!1), z = A(!1), V = A(!1), S = A(null), L = A(!1), re = A(null), X = A(""), U = A(!1), le = A(null), oe = A(""), F = A(!1), ae = A([]), ve = D(
      () => it.map((r) => ({ ...r, label: c(`provider.${r.id}`) }))
    ), C = A(!1), Ke = A(null), ne = A(""), de = A(""), Pe = A(!1);
    let pe = 0;
    const Me = D(() => {
      if (Array.isArray(y.savedProviders)) return y.savedProviders;
      const r = /* @__PURE__ */ new Map();
      for (const l of y.savedModels || []) {
        const s = typeof l?.endpoint == "string" ? l.endpoint.trim().replace(/\/+$/, "") : "";
        if (!s) continue;
        const M = ve.value.find((ie) => ie.url === s), $ = r.get(s) || {
          endpoint: s,
          label: M?.label || s,
          icon: M?.icon || Qe(s) || "",
          keyCount: 0,
          models: []
        };
        $.keyCount += 1, typeof l.modelName == "string" && l.modelName && $.models.push(l.modelName), r.set(s, $);
      }
      return Array.from(r.values());
    }), De = D(() => {
      const r = ne.value.trim().toLowerCase();
      return r ? Me.value.filter(
        (l) => l.label.toLowerCase().includes(r) || l.endpoint.toLowerCase().includes(r)
      ) : Me.value;
    }), qe = D(
      () => Me.value.find((r) => r.endpoint === d.value.endpoint.trim().replace(/\/+$/, ""))
    );
    function Ye() {
      C.value = !C.value, C.value && Ke.value?.focus();
    }
    function Ge() {
      setTimeout(() => {
        C.value = !1;
      }, 150);
    }
    async function K(r) {
      if (!r) return;
      ne.value = r.label, C.value = !1, de.value = "", d.value.endpoint = r.endpoint, X.value = r.endpoint, N.value.endpoint = "", fe(r.endpoint);
      const l = ++pe;
      Pe.value = !0;
      try {
        const s = await fetch(
          `${y.apiBase}/provider-credential?endpoint=${encodeURIComponent(r.endpoint)}`
        );
        if (!s.ok) {
          de.value = c("savedProviderKeyFailed");
          return;
        }
        const M = await s.json();
        if (l !== pe) return;
        M?.apiKey && (d.value.apiKey = M.apiKey, de.value = c("savedProviderFilled")), M?.accessKeyId && (d.value.accessKeyId = M.accessKeyId), M?.secretAccessKey && (d.value.secretAccessKey = M.secretAccessKey);
      } catch {
        l === pe && (de.value = c("savedProviderKeyFailed"));
      } finally {
        l === pe && (Pe.value = !1);
      }
    }
    const se = D(() => ve.value.find((r) => r.url === d.value.endpoint)), Ie = D(() => {
      const r = ve.value, l = X.value.toLowerCase();
      return l ? r.filter(
        (s) => s.label.toLowerCase().includes(l) || s.url.toLowerCase().includes(l)
      ) : r;
    });
    function Le() {
      X.value = d.value.endpoint, L.value = !0, S.value = null;
    }
    function We() {
      L.value = !L.value, L.value && re.value?.focus();
    }
    function ge(r) {
      r && (d.value.endpoint = r.url, X.value = r.url, L.value = !1, N.value.endpoint = "", S.value = null, fe(r.url));
    }
    function Je() {
      setTimeout(() => {
        L.value = !1;
      }, 150);
    }
    const G = D(() => {
      const r = oe.value.toLowerCase();
      return r ? ae.value.filter(
        (l) => l.id.toLowerCase().includes(r) || (l.desc || "").toLowerCase().includes(r)
      ) : ae.value;
    });
    function me() {
      oe.value = d.value.modelName, U.value = !0, S.value = null;
    }
    function Se() {
      U.value = !U.value, U.value && (le.value?.focus(), !ae.value.length && d.value.endpoint && fe(d.value.endpoint));
    }
    function ye(r) {
      r && (d.value.modelName = r.id, oe.value = r.id, U.value = !1, N.value.modelName = "", S.value = null);
    }
    function be() {
      U.value = !0, !ae.value.length && d.value.endpoint && fe(d.value.endpoint);
    }
    function Xe() {
      setTimeout(() => {
        U.value = !1;
      }, 150);
    }
    function Ze() {
      const r = d.value.endpoint.trim();
      !r || F.value || (oe.value = "", U.value = !0, fe(r));
    }
    let Ee = 0;
    async function fe(r) {
      if (!r) return;
      const l = ++Ee;
      F.value = !0;
      try {
        const s = {}, M = d.value.apiKey.trim();
        M && (s["x-api-key"] = M);
        const $ = await fetch(
          `${y.apiBase}/models?endpoint=${encodeURIComponent(r)}`,
          { headers: s }
        );
        if ($.ok) {
          const ie = await $.json();
          if (l !== Ee) return;
          ae.value = (ie.models || []).map(
            (Z) => typeof Z == "string" ? { id: Z } : Z
          );
        }
      } catch {
      } finally {
        l === Ee && (F.value = !1);
      }
    }
    we(() => y.initial, (r) => {
      d.value = {
        endpoint: r?.endpoint ?? "",
        modelName: r?.modelName ?? "",
        displayName: r?.displayName ?? "",
        apiKey: r?.apiKey ?? "",
        accessKeyId: r?.accessKeyId ?? "",
        secretAccessKey: r?.secretAccessKey ?? ""
      }, N.value = { endpoint: "", modelName: "" }, S.value = null, X.value = "", oe.value = "", ne.value = "", de.value = "", pe += 1, Pe.value = !1, X.value = "", oe.value = "", ae.value = [], Ee += 1, F.value = !1;
    }), we(() => d.value.apiKey, (r, l) => {
      const s = l && l.trim().length > 0, M = r && r.trim().length > 0;
      s !== M && d.value.endpoint && fe(d.value.endpoint);
    });
    function $e() {
      N.value = { endpoint: "", modelName: "" };
      let r = !0;
      return d.value.endpoint.trim() || (N.value.endpoint = c("errEndpointRequired"), r = !1), d.value.modelName.trim() || (N.value.modelName = c("errModelRequired"), r = !1), r;
    }
    async function et() {
      if ($e()) {
        V.value = !0, S.value = null;
        try {
          const r = await fetch(`${y.apiBase}/test`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: y.initial?.id ?? void 0,
              endpoint: d.value.endpoint,
              modelName: d.value.modelName,
              apiKey: d.value.apiKey
            })
          }), l = await r.json();
          r.ok && l.ok ? (S.value = { ok: !0, message: l.message || c("okDefault") }, J("test-success", l)) : (S.value = { ok: !1, message: l.message || c("failDefault") }, J("test-fail", l));
        } catch (r) {
          S.value = { ok: !1, message: `${c("networkError")}: ${r.message}` }, J("test-fail", { message: r.message });
        } finally {
          V.value = !1;
        }
      }
    }
    async function Re(r = !1) {
      if ($e()) {
        r ? z.value = !0 : O.value = !0;
        try {
          const l = {
            endpoint: d.value.endpoint.trim(),
            modelName: d.value.modelName.trim(),
            displayName: d.value.displayName.trim() || d.value.modelName.trim(),
            apiKey: d.value.apiKey
          };
          T.value && (l.accessKeyId = d.value.accessKeyId.trim(), l.secretAccessKey = d.value.secretAccessKey.trim());
          const s = y.initial?.id, M = await fetch(
            s != null ? `${y.apiBase}/models/${s}` : `${y.apiBase}/models`,
            {
              method: s != null ? "PUT" : "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(l)
            }
          ), $ = await M.json();
          if (!M.ok) {
            S.value = { ok: !1, message: $.message || c("saveFailDefault") };
            return;
          }
          const ie = $.id ?? s;
          if (r && ie != null && !(await fetch(`${y.apiBase}/models/${ie}/default`, { method: "POST" })).ok) {
            S.value = { ok: !1, message: c("saveAndUseFail") }, J("save", { ...l, id: ie });
            return;
          }
          J("save", { ...l, id: ie, ...r ? { isDefault: !0 } : {} });
        } catch (l) {
          S.value = { ok: !1, message: `${c("networkError")}: ${l.message}` };
        } finally {
          O.value = !1, z.value = !1;
        }
      }
    }
    return we(() => [d.value.endpoint, d.value.modelName, d.value.apiKey], () => {
      S.value = null;
    }), (r, l) => (u(), f("div", {
      class: "form-wrap",
      style: _e(i.value)
    }, [
      !Q.value && v.savedProviders.length ? (u(), f("div", sa, [
        n("label", ia, g(p(c)("savedProvider")), 1),
        n("div", {
          class: q(["combobox", { open: C.value }])
        }, [
          n("div", ra, [
            b(h, {
              name: "server",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ue(n("input", {
              ref_key: "providerInputRef",
              ref: Ke,
              "onUpdate:modelValue": l[0] || (l[0] = (s) => ne.value = s),
              class: "combo-input",
              placeholder: p(c)("savedProviderPlaceholder"),
              autocomplete: "off",
              onFocus: l[1] || (l[1] = (s) => C.value = !0),
              onBlur: Ge,
              onInput: l[2] || (l[2] = (s) => C.value = !0),
              onKeydown: [
                l[3] || (l[3] = ce(_((s) => K(De.value[0]), ["prevent"]), ["enter"])),
                l[4] || (l[4] = ce(_((s) => C.value = !1, ["stop"]), ["escape"])),
                l[5] || (l[5] = ce((s) => C.value = !1, ["tab"]))
              ]
            }, null, 40, da), [
              [Fe, ne.value]
            ]),
            ne.value ? (u(), f("button", {
              key: 0,
              type: "button",
              class: "combo-clear",
              tabindex: "-1",
              onMousedown: l[6] || (l[6] = _((s) => {
                ne.value = "", C.value = !1;
              }, ["prevent"]))
            }, [
              b(h, {
                name: "close",
                size: 12,
                color: "var(--text-dim)"
              })
            ], 32)) : x("", !0),
            n("button", {
              type: "button",
              class: "combo-arrow",
              tabindex: "-1",
              onMousedown: _(Ye, ["prevent"])
            }, [
              b(h, {
                name: C.value ? "chevronUp" : "chevronDown",
                size: 14,
                color: "var(--text-dim)"
              }, null, 8, ["name"])
            ], 32)
          ]),
          C.value && De.value.length ? (u(), f("div", ua, [
            (u(!0), f(xe, null, Ne(De.value, (s) => (u(), f("button", {
              key: s.endpoint,
              type: "button",
              class: q(["dropdown-item has-logo", { active: qe.value?.endpoint === s.endpoint }]),
              onMousedown: _((M) => K(s), ["prevent"])
            }, [
              s.icon ? (u(), f("img", {
                key: 0,
                class: "item-logo",
                src: Ce(s.icon),
                alt: s.label,
                width: "16",
                height: "16",
                onError: (M) => w(M, s.icon)
              }, null, 40, va)) : x("", !0),
              n("span", pa, g(s.label), 1),
              n("span", ma, g(s.endpoint), 1),
              qe.value?.endpoint === s.endpoint ? (u(), te(h, {
                key: 1,
                name: "check",
                size: 13,
                color: "var(--primary)",
                class: "item-check"
              })) : x("", !0)
            ], 42, ca))), 128))
          ])) : x("", !0)
        ], 2),
        de.value ? (u(), f("span", fa, g(de.value), 1)) : x("", !0)
      ])) : x("", !0),
      n("div", ha, [
        n("label", ga, [
          W(g(p(c)("endpoint")) + " ", 1),
          l[29] || (l[29] = n("span", { class: "required" }, "*", -1))
        ]),
        n("div", {
          class: q(["combobox", { open: L.value, error: N.value.endpoint }])
        }, [
          n("div", ya, [
            se.value ? (u(), f("img", {
              key: 0,
              class: "field-icon provider-logo",
              src: Ce(se.value.icon),
              alt: se.value.label,
              width: "16",
              height: "16",
              onError: l[7] || (l[7] = (s) => w(s, se.value.icon))
            }, null, 40, ba)) : (u(), te(h, {
              key: 1,
              name: "globe",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            })),
            ue(n("input", {
              ref_key: "endpointInputRef",
              ref: re,
              "onUpdate:modelValue": l[8] || (l[8] = (s) => d.value.endpoint = s),
              class: "combo-input",
              placeholder: p(c)("endpointPlaceholder"),
              autocomplete: "off",
              onFocus: l[9] || (l[9] = (s) => L.value = !0),
              onBlur: Je,
              onInput: Le,
              onKeydown: [
                l[10] || (l[10] = ce(_((s) => ge(Ie.value[0]), ["prevent"]), ["enter"])),
                l[11] || (l[11] = ce(_((s) => L.value = !1, ["stop"]), ["escape"])),
                l[12] || (l[12] = ce((s) => L.value = !1, ["tab"]))
              ]
            }, null, 40, ka), [
              [Fe, d.value.endpoint]
            ]),
            d.value.endpoint ? (u(), f("button", {
              key: 2,
              type: "button",
              class: "combo-clear",
              tabindex: "-1",
              onMousedown: l[13] || (l[13] = _((s) => {
                d.value.endpoint = "", L.value = !1;
              }, ["prevent"]))
            }, [
              b(h, {
                name: "close",
                size: 12,
                color: "var(--text-dim)"
              })
            ], 32)) : x("", !0),
            n("button", {
              type: "button",
              class: "combo-arrow",
              tabindex: "-1",
              onMousedown: _(We, ["prevent"])
            }, [
              b(h, {
                name: L.value ? "chevronUp" : "chevronDown",
                size: 14,
                color: "var(--text-dim)"
              }, null, 8, ["name"])
            ], 32)
          ]),
          L.value && Ie.value.length ? (u(), f("div", Aa, [
            (u(!0), f(xe, null, Ne(Ie.value, (s) => (u(), f("button", {
              key: s.url,
              type: "button",
              class: q(["dropdown-item has-logo", { active: d.value.endpoint === s.url }]),
              onMousedown: _((M) => ge(s), ["prevent"])
            }, [
              n("img", {
                class: "item-logo",
                src: Ce(s.icon),
                alt: s.label,
                width: "16",
                height: "16",
                onError: (M) => w(M, s.icon)
              }, null, 40, xa),
              n("span", Ca, g(s.label), 1),
              n("span", Ma, g(s.url), 1),
              d.value.endpoint === s.url ? (u(), te(h, {
                key: 0,
                name: "check",
                size: 13,
                color: "var(--primary)",
                class: "item-check"
              })) : x("", !0)
            ], 42, wa))), 128))
          ])) : x("", !0)
        ], 2),
        N.value.endpoint ? (u(), f("span", Ia, [
          b(h, {
            name: "alertCircle",
            size: 12,
            color: "var(--error)"
          }),
          W(" " + g(N.value.endpoint), 1)
        ])) : x("", !0)
      ]),
      n("div", Sa, [
        n("label", Ea, g(p(c)("apiKey")), 1),
        n("div", Ra, [
          b(h, {
            name: "key",
            size: 15,
            color: "var(--text-dim)",
            class: "field-icon"
          }),
          ue(n("input", {
            "onUpdate:modelValue": l[14] || (l[14] = (s) => d.value.apiKey = s),
            type: H.value ? "text" : "password",
            class: "text-input has-two-right",
            placeholder: Q.value ? p(c)("apiKeyEditPlaceholder") : p(c)("apiKeyPlaceholder"),
            autocomplete: "new-password",
            spellcheck: "false"
          }, null, 8, Fa), [
            [$t, d.value.apiKey]
          ]),
          ue(n("button", {
            type: "button",
            class: "eye-btn",
            style: { right: "34px" },
            tabindex: "-1",
            onClick: l[15] || (l[15] = (s) => d.value.apiKey = "")
          }, [
            b(h, {
              name: "close",
              size: 12,
              color: "var(--text-dim)"
            })
          ], 512), [
            [yt, d.value.apiKey]
          ]),
          n("button", {
            type: "button",
            class: "eye-btn",
            tabindex: "-1",
            onClick: l[16] || (l[16] = (s) => H.value = !H.value)
          }, [
            b(h, {
              name: H.value ? "eyeOff" : "eye",
              size: 15,
              color: "var(--text-dim)"
            }, null, 8, ["name"])
          ])
        ])
      ]),
      n("div", Na, [
        n("label", Ka, [
          W(g(p(c)("model")) + " ", 1),
          l[30] || (l[30] = n("span", { class: "required" }, "*", -1))
        ]),
        n("div", {
          class: q(["combobox", { open: U.value, error: N.value.modelName }])
        }, [
          n("div", Pa, [
            b(h, {
              name: "cpu",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ue(n("input", {
              ref_key: "modelInputRef",
              ref: le,
              "onUpdate:modelValue": l[17] || (l[17] = (s) => d.value.modelName = s),
              class: "combo-input",
              placeholder: p(c)("modelPlaceholder"),
              autocomplete: "off",
              onFocus: be,
              onBlur: Xe,
              onInput: me,
              onKeydown: [
                l[18] || (l[18] = ce(_((s) => ye(G.value[0]), ["prevent"]), ["enter"])),
                l[19] || (l[19] = ce(_((s) => U.value = !1, ["stop"]), ["escape"])),
                l[20] || (l[20] = ce((s) => U.value = !1, ["tab"]))
              ]
            }, null, 40, Da), [
              [Fe, d.value.modelName]
            ]),
            d.value.modelName ? (u(), f("button", {
              key: 0,
              type: "button",
              class: "combo-clear",
              tabindex: "-1",
              onMousedown: l[21] || (l[21] = _((s) => {
                d.value.modelName = "", U.value = !1;
              }, ["prevent"]))
            }, [
              b(h, {
                name: "close",
                size: 12,
                color: "var(--text-dim)"
              })
            ], 32)) : x("", !0),
            d.value.endpoint ? (u(), f("button", {
              key: 1,
              type: "button",
              class: "combo-icon-btn",
              title: p(c)("refreshModels"),
              "aria-label": p(c)("refreshModels"),
              tabindex: "-1",
              disabled: F.value,
              onMousedown: _(Ze, ["prevent"])
            }, [
              b(h, {
                name: "refresh",
                size: 13,
                color: "var(--text-dim)",
                class: q({ spin: F.value })
              }, null, 8, ["class"])
            ], 40, qa)) : x("", !0),
            n("button", {
              type: "button",
              class: "combo-arrow",
              tabindex: "-1",
              onMousedown: _(Se, ["prevent"])
            }, [
              b(h, {
                name: U.value ? "chevronUp" : "chevronDown",
                size: 14,
                color: "var(--text-dim)"
              }, null, 8, ["name"])
            ], 32)
          ]),
          U.value && (G.value.length || F.value || d.value.endpoint && !ae.value.length) ? (u(), f("div", Ta, [
            F.value ? (u(), f("div", La, [
              b(h, {
                name: "loader",
                size: 14,
                color: "var(--text-dim)",
                class: "spin"
              }),
              n("span", null, g(p(c)("loadingModels")), 1)
            ])) : G.value.length ? (u(!0), f(xe, { key: 2 }, Ne(G.value, (s) => (u(), f("button", {
              key: s.id,
              type: "button",
              class: q(["dropdown-item", { active: d.value.modelName === s.id }]),
              onMousedown: _((M) => ye(s), ["prevent"])
            }, [
              n("span", Oa, g(s.id), 1),
              s.desc ? (u(), f("span", Ua, g(s.desc), 1)) : x("", !0),
              d.value.modelName === s.id ? (u(), te(h, {
                key: 1,
                name: "check",
                size: 13,
                color: "var(--primary)",
                class: "item-check"
              })) : x("", !0)
            ], 42, Ba))), 128)) : (u(), f("div", $a, [
              n("span", null, g(p(c)("noModels")), 1)
            ]))
          ])) : x("", !0)
        ], 2),
        N.value.modelName ? (u(), f("span", _a, [
          b(h, {
            name: "alertCircle",
            size: 12,
            color: "var(--error)"
          }),
          W(" " + g(N.value.modelName), 1)
        ])) : x("", !0)
      ]),
      n("div", Ha, [
        n("label", za, g(p(c)("displayName")), 1),
        n("div", ja, [
          b(h, {
            name: "tag",
            size: 15,
            color: "var(--text-dim)",
            class: "field-icon"
          }),
          ue(n("input", {
            "onUpdate:modelValue": l[22] || (l[22] = (s) => d.value.displayName = s),
            class: "text-input",
            placeholder: p(c)("displayNamePlaceholder"),
            autocomplete: "off"
          }, null, 8, Va), [
            [Fe, d.value.displayName]
          ]),
          ue(n("button", {
            type: "button",
            class: "eye-btn",
            tabindex: "-1",
            onClick: l[23] || (l[23] = (s) => d.value.displayName = "")
          }, [
            b(h, {
              name: "close",
              size: 12,
              color: "var(--text-dim)"
            })
          ], 512), [
            [yt, d.value.displayName]
          ])
        ])
      ]),
      T.value ? (u(), f("div", Qa, [
        n("p", Ya, g(p(c)("arkUsageHint")), 1),
        n("div", Ga, [
          n("label", Wa, g(p(c)("accessKeyId")), 1),
          n("div", Ja, [
            b(h, {
              name: "key",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ue(n("input", {
              "onUpdate:modelValue": l[24] || (l[24] = (s) => d.value.accessKeyId = s),
              class: "text-input",
              placeholder: Y.value,
              autocomplete: "off",
              spellcheck: "false"
            }, null, 8, Xa), [
              [Fe, d.value.accessKeyId]
            ])
          ])
        ]),
        n("div", Za, [
          n("label", eo, g(p(c)("secretAccessKey")), 1),
          n("div", to, [
            b(h, {
              name: "key",
              size: 15,
              color: "var(--text-dim)",
              class: "field-icon"
            }),
            ue(n("input", {
              "onUpdate:modelValue": l[25] || (l[25] = (s) => d.value.secretAccessKey = s),
              type: "password",
              class: "text-input",
              placeholder: Y.value,
              autocomplete: "new-password",
              spellcheck: "false"
            }, null, 8, ao), [
              [Fe, d.value.secretAccessKey]
            ])
          ])
        ])
      ])) : x("", !0),
      b(lt, { name: "banner" }, {
        default: nt(() => [
          S.value ? (u(), f("div", {
            key: 0,
            class: q(["test-banner", S.value.ok ? "ok" : "fail"])
          }, [
            b(h, {
              name: S.value.ok ? "checkCircle" : "xCircle",
              size: 15,
              color: S.value.ok ? "var(--success)" : "var(--error)"
            }, null, 8, ["name", "color"]),
            n("span", null, g(S.value.message), 1)
          ], 2)) : x("", !0)
        ]),
        _: 1
      }),
      n("div", oo, [
        n("button", {
          type: "button",
          class: "btn btn-ghost",
          onClick: l[26] || (l[26] = (s) => J("cancel"))
        }, g(p(c)("cancel")), 1),
        n("div", lo, [
          n("button", {
            type: "button",
            class: "btn btn-outline",
            disabled: V.value,
            onClick: et
          }, [
            V.value ? (u(), te(h, {
              key: 0,
              name: "loader",
              size: 14,
              color: "currentColor",
              class: "spin"
            })) : (u(), te(h, {
              key: 1,
              name: "zap",
              size: 14,
              color: "currentColor"
            })),
            W(" " + g(V.value ? p(c)("testing") : p(c)("test")), 1)
          ], 8, no),
          Q.value ? x("", !0) : (u(), f("button", {
            key: 0,
            type: "button",
            class: "btn btn-outline",
            disabled: O.value || z.value,
            onClick: l[27] || (l[27] = (s) => Re(!0))
          }, [
            z.value ? (u(), te(h, {
              key: 0,
              name: "loader",
              size: 14,
              color: "currentColor",
              class: "spin"
            })) : (u(), te(h, {
              key: 1,
              name: "star",
              size: 14,
              color: "currentColor"
            })),
            W(" " + g(z.value ? p(c)("saving") : p(c)("saveAndUse")), 1)
          ], 8, so)),
          n("button", {
            type: "button",
            class: "btn btn-primary",
            disabled: O.value || z.value,
            onClick: l[28] || (l[28] = (s) => Re(!1))
          }, [
            O.value ? (u(), te(h, {
              key: 0,
              name: "loader",
              size: 14,
              color: "currentColor",
              class: "spin"
            })) : (u(), te(h, {
              key: 1,
              name: "check",
              size: 14,
              color: "currentColor"
            })),
            W(" " + g(O.value ? p(c)("saving") : p(c)("save")), 1)
          ], 8, io)
        ])
      ])
    ], 4));
  }
}, uo = /* @__PURE__ */ st(ro, [["__scopeId", "data-v-0a24c45d"]]), co = [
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
function vo(v) {
  const I = typeof v == "string" ? v.trim() : "";
  if (!I) return "";
  let y = "";
  try {
    y = new URL(I).hostname.toLowerCase();
  } catch {
    return "";
  }
  const k = co.find((c) => c.test.test(y));
  return k ? k.url : "";
}
const po = { class: "list-head" }, mo = { class: "list-title" }, fo = {
  key: 0,
  class: "count-pill"
}, ho = { class: "head-actions" }, go = ["aria-checked", "title"], yo = ["disabled"], bo = ["disabled"], ko = ["title", "aria-label", "disabled"], Ao = ["title", "aria-label", "disabled"], wo = {
  key: 0,
  class: "error-banner"
}, xo = { class: "error-body" }, Co = {
  key: 0,
  class: "error-hint"
}, Mo = {
  key: 0,
  class: "list-empty"
}, Io = { class: "empty-title" }, So = {
  key: 1,
  class: "list-empty"
}, Eo = { class: "empty-icon" }, Ro = { class: "empty-title" }, Fo = { class: "empty-desc" }, No = ["aria-expanded", "title", "onClick"], Ko = { class: "group-title" }, Po = { class: "count-pill" }, Do = { class: "group-hint" }, qo = {
  key: 0,
  class: "group-empty"
}, To = {
  key: 1,
  class: "model-list"
}, Lo = ["onDragover", "onDrop"], $o = ["title", "aria-label", "onDragstart"], Bo = { class: "model-logo-box" }, Oo = ["src", "onError"], Uo = {
  key: 1,
  class: "model-logo-fallback",
  "aria-hidden": "true"
}, _o = {
  key: 2,
  class: "model-family-badge",
  "aria-hidden": "true"
}, Ho = ["src", "onError"], zo = { class: "model-info" }, jo = { class: "model-name-row" }, Vo = ["title"], Qo = {
  key: 0,
  class: "default-badge"
}, Yo = ["title"], Go = {
  key: 1,
  class: "status-dot"
}, Wo = ["title"], Jo = { class: "model-meta" }, Xo = ["title"], Zo = ["title"], el = {
  key: 0,
  class: "model-key"
}, tl = ["title"], al = ["title"], ol = { class: "model-actions" }, ll = ["title", "aria-label", "disabled", "onClick"], nl = ["title", "aria-label", "disabled", "onClick"], sl = ["title", "aria-label", "onClick"], il = ["title", "aria-label", "disabled", "onClick"], rl = ["href", "title", "aria-label"], dl = ["onClick"], ul = ["title", "aria-label", "onClick"], cl = ["aria-label"], vl = { class: "modal-head" }, pl = { class: "modal-title" }, ml = ["title", "aria-label"], fl = { class: "modal-body" }, hl = {
  __name: "SavedModelList",
  props: {
    /** Base URL for the API middleware, e.g. '/api/ai-model' */
    apiBase: { type: String, default: "/api/ai-model" },
    /** Current theme: 'dark' | 'light' */
    theme: { type: String, default: "dark" },
    /** UI language: 'zh-CN' | 'en-US' */
    locale: {
      type: String,
      default: Te,
      validator: (v) => kt.includes(v) || v == null || v === ""
    },
    /** Auto-test connectivity after loading and saving */
    autoTest: { type: Boolean, default: !0 },
    /** Polling interval (ms) for the auto-select switch; 0 disables polling */
    checkInterval: { type: Number, default: 6e4 }
  },
  emits: ["save", "delete", "copy", "import", "export", "set-default", "auto-switch", "test-success", "test-fail", "reorder"],
  setup(v, { expose: I, emit: y }) {
    const k = v, c = y, Q = D(() => ze(k.locale)), { t: i } = At(Q), Ce = D(() => wt(k.theme)), w = A([]), J = A(!1), d = A(!1), T = A(""), Y = A(""), N = A({}), H = A({}), O = A({}), z = A({}), V = A({}), S = A(null), L = A(null), re = A(!1), X = A(!1), U = A(null), le = A(null);
    let oe = null;
    const F = A(!1);
    let ae = null, ve = !1;
    const C = A(void 0), Ke = A(null), ne = D(
      () => C.value === null ? i("saved.addTitle") : i("saved.editTitle")
    ), de = D(() => {
      const e = /* @__PURE__ */ new Map();
      for (const a of w.value || []) {
        const t = typeof a?.endpoint == "string" ? a.endpoint.trim().replace(/\/+$/, "") : "";
        if (!t) continue;
        const o = it.find((E) => E.url === t), m = e.get(t) || {
          endpoint: t,
          label: o ? i(`provider.${o.id}`) : t,
          icon: o?.icon || Qe(t) || "",
          models: []
        };
        typeof a.modelName == "string" && a.modelName && m.models.push(a.modelName), e.set(t, m);
      }
      return Array.from(e.values());
    }), Pe = D(() => {
      if (C.value === null || C.value === void 0) return null;
      const e = w.value.find((a) => a.id === C.value);
      return e ? {
        id: e.id,
        endpoint: e.endpoint,
        modelName: e.modelName,
        displayName: e.displayName,
        apiKey: "",
        hasAkSk: !!e.hasAkSk
      } : null;
    });
    function pe(e) {
      return vo(e?.endpoint);
    }
    function Me(e) {
      return ta(e.endpoint, k.theme)[z.value[e.id] || 0] || "";
    }
    function De(e) {
      z.value = { ...z.value, [e.id]: (z.value[e.id] || 0) + 1 };
    }
    function qe(e) {
      const a = e.displayName || e.modelName, t = bt(a, k.theme, e.endpoint);
      return (t.length ? t : bt(e.modelName, k.theme, e.endpoint))[V.value[e.id] || 0] || "";
    }
    function Ye(e) {
      V.value = { ...V.value, [e.id]: (V.value[e.id] || 0) + 1 };
    }
    function Ge(e) {
      const a = (e.displayName || e.modelName || "").trim();
      return a ? a.charAt(0).toUpperCase() : "?";
    }
    function K(e) {
      return N.value[e] || { state: "untested", message: "" };
    }
    function se(e, a) {
      N.value = { ...N.value, [e]: a };
    }
    function Ie(e) {
      const a = K(e).latencyMs;
      return typeof a != "number" || !Number.isFinite(a) || a < 0 ? "" : a >= 1e3 ? `${(a / 1e3).toFixed(1)}s` : `${Math.round(a)}ms`;
    }
    function Le(e) {
      const a = K(e).state;
      return i(a === "ok" ? "saved.connected" : a === "fail" ? "saved.failed" : a === "testing" ? "saved.testing" : "saved.untested");
    }
    function We(e) {
      return K(e).message || Le(e);
    }
    function ge(e) {
      const a = K(e.id).state;
      return a === "ok" ? !0 : a === "testing" ? H.value[e.id] === "ok" : !1;
    }
    const Je = D(() => [
      {
        key: "available",
        title: i("saved.groupAvailable"),
        hint: i("saved.priorityHint"),
        empty: i("saved.emptyAvailable"),
        models: w.value.filter(ge)
      },
      {
        key: "unavailable",
        title: i("saved.groupUnavailable"),
        hint: i("saved.dragHint"),
        empty: i("saved.emptyUnavailable"),
        models: w.value.filter((e) => !ge(e))
      }
    ]), G = A(null), me = A(null), Se = A(!1), ye = A({ available: !1, unavailable: !0 });
    function be(e) {
      return !!ye.value[e];
    }
    function Xe(e) {
      ye.value = { ...ye.value, [e]: !ye.value[e] };
    }
    function Ze(e, a, t) {
      if (Se.value) {
        t.preventDefault();
        return;
      }
      G.value = { id: e.id, group: a }, me.value = null;
      try {
        t.dataTransfer.effectAllowed = "move", t.dataTransfer.setData("text/plain", String(e.id));
        const o = t.currentTarget?.closest?.(".model-card");
        o && t.dataTransfer.setDragImage(o, 24, 24);
      } catch {
      }
    }
    function Ee(e, a, t) {
      const o = G.value;
      if (!(!o || o.group !== a)) {
        t.preventDefault();
        try {
          t.dataTransfer.dropEffect = "move";
        } catch {
        }
        me.value !== e.id && (me.value = e.id);
      }
    }
    function fe() {
      G.value = null, me.value = null;
    }
    function $e(e, a, t) {
      t.preventDefault();
      const o = G.value;
      G.value = null, me.value = null, !(!o || o.group !== a || o.id === e.id) && et(a, o.id, e.id);
    }
    async function et(e, a, t) {
      if (Se.value) return;
      const o = w.value, m = o.filter((B) => e === "available" ? ge(B) : !ge(B)).map((B) => B.id), E = m.indexOf(a), j = m.indexOf(t);
      if (E < 0 || j < 0 || E === j) return;
      const ee = m.slice();
      ee.splice(E, 1);
      const he = ee.indexOf(t);
      ee.splice(E < j ? he + 1 : he, 0, a);
      const R = new Set(m);
      let Ae = 0;
      const ot = o.map((B) => R.has(B.id) ? ee[Ae++] : B.id), Dt = o.slice(), qt = new Map(o.map((B) => [B.id, B])), Tt = ot.map((B) => qt.get(B)).filter(Boolean);
      w.value = Tt, T.value = "", Y.value = "", Se.value = !0;
      try {
        const B = await fetch(`${k.apiBase}/models/reorder`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: ot })
        });
        if (!B.ok) {
          const Lt = await B.json().catch(() => ({}));
          throw new Error(Lt.message || `HTTP ${B.status}`);
        }
        c("reorder", { ids: ot });
      } catch (B) {
        w.value = Dt, T.value = `${i("saved.reorderFailed")}: ${B.message}`, Y.value = "";
      } finally {
        Se.value = !1;
      }
    }
    function Re(e) {
      return O.value[e] || { state: "none" };
    }
    function r(e, a) {
      O.value = { ...O.value, [e]: a };
    }
    function l(e) {
      if (!O.value[e]) return;
      const a = { ...O.value };
      delete a[e], O.value = a;
    }
    function s(e, a) {
      const t = Number(e);
      if (!Number.isFinite(t)) return "—";
      const o = Math.abs(t) >= 100 ? t.toFixed(0) : t.toFixed(2);
      return a === "CNY" ? `¥${o}` : a === "USD" ? `$${o}` : `${o} ${a || ""}`.trim();
    }
    function M(e) {
      return e === "five_hour" ? "5h" : e === "weekly" ? i("saved.quotaWeek") : e === "monthly" ? i("saved.quotaMonth") : e;
    }
    function $(e) {
      const a = Re(e);
      if (a.state === "ok") {
        const t = a.data || {};
        if (t.kind === "balance" && t.balance)
          return `${i("saved.quotaRemaining")} ${s(t.balance.amount, t.balance.currency)}`;
        if (t.kind === "usage" && Array.isArray(t.windows) && t.windows.length) {
          const o = t.windows.map((m) => `${M(m.key)} ${Math.round(m.remainingPercent)}%`);
          return `${i("saved.quotaRemaining")} ${o.join(" · ")}`;
        }
        return "";
      }
      return a.state === "missing" ? i("saved.quotaMissingAkSk") : a.state === "error" ? i("saved.quotaFailed") : "";
    }
    function ie(e) {
      const a = Re(e);
      if (a.state === "missing" || a.state === "error") return a.message || $(e);
      if (a.state !== "ok") return "";
      const t = a.data || {}, o = [];
      if (t.plan && o.push(t.plan), t.kind === "balance" && t.balance && (o.push(`${i("saved.quotaRemaining")}: ${s(t.balance.amount, t.balance.currency)}`), t.balance.total != null && o.push(`${i("saved.quotaTotal")}: ${s(t.balance.total, t.balance.currency)}`), t.balance.used != null && o.push(`${i("saved.quotaUsed")}: ${s(t.balance.used, t.balance.currency)}`)), t.kind === "usage" && Array.isArray(t.windows))
        for (const m of t.windows) {
          let E = `${M(m.key)} ${i("saved.quotaRemaining")} ${Math.round(m.remainingPercent)}%`;
          m.resetsAt && (E += ` (${i("saved.quotaResets")} ${new Date(m.resetsAt).toLocaleString()})`), o.push(E);
        }
      return o.join(" · ") || $(e);
    }
    async function Z({ autoTest: e = !0 } = {}) {
      J.value = !0, T.value = "", Y.value = "";
      try {
        const a = await fetch(`${k.apiBase}/models/saved`, { cache: "no-store" });
        if (!a.ok) throw new Error(`HTTP ${a.status}`);
        const t = await a.json();
        w.value = Array.isArray(t.models) ? t.models : [];
        const o = new Set(w.value.map((R) => R.id)), m = {};
        for (const [R, Ae] of Object.entries(N.value))
          o.has(Number(R)) && (m[R] = Ae);
        N.value = m;
        const E = {};
        for (const [R, Ae] of Object.entries(H.value))
          o.has(Number(R)) && (E[R] = Ae);
        H.value = E;
        const j = {};
        for (const R of Object.keys(z.value))
          o.has(Number(R)) && (j[R] = z.value[R]);
        z.value = j;
        const ee = {};
        for (const R of Object.keys(V.value))
          o.has(Number(R)) && (ee[R] = V.value[R]);
        V.value = ee;
        const he = {};
        for (const [R, Ae] of Object.entries(O.value))
          o.has(Number(R)) && (he[R] = Ae);
        O.value = he, e && k.autoTest && w.value.length && await tt(), F.value && await Ue();
      } catch (a) {
        T.value = `${i("saved.loadFailed")}: ${a.message}`, Y.value = i("saved.loadFailedHint");
      } finally {
        J.value = !1;
      }
    }
    async function rt(e, { silent: a = !1 } = {}) {
      r(e, { state: "loading" });
      try {
        const t = await fetch(`${k.apiBase}/models/${e}/quota`, { cache: "no-store" }), o = await t.json().catch(() => ({}));
        if (t.status === 404) {
          l(e);
          return;
        }
        if (!t.ok || o.ok === !1) {
          if (a) {
            l(e);
            return;
          }
          o.code === "missing_aksk" ? r(e, { state: "missing", message: o.message || "" }) : r(e, { state: "error", message: o.message || `HTTP ${t.status}` });
          return;
        }
        if (!o.supported) {
          l(e);
          return;
        }
        r(e, { state: "ok", data: o });
      } catch (t) {
        if (a) {
          l(e);
          return;
        }
        r(e, { state: "error", message: t.message });
      }
    }
    async function ke(e) {
      if (K(e).state !== "testing") {
        se(e, { state: "testing", message: "" });
        try {
          const a = await fetch(`${k.apiBase}/models/${e}/test`, { method: "POST" }), t = await a.json().catch(() => ({}));
          if (a.ok && t.ok)
            se(e, { state: "ok", message: t.message || i("okDefault"), latencyMs: t.latencyMs }), H.value = { ...H.value, [e]: "ok" }, rt(e), c("test-success", { id: e, ...t });
          else {
            const o = t.message || "";
            se(e, { state: "fail", message: o || i("failDefault"), latencyMs: t.latencyMs }), H.value = { ...H.value, [e]: "fail" }, /429|限流|额度/.test(o) ? rt(e, { silent: !0 }) : l(e), c("test-fail", { id: e, ...t });
          }
        } catch (a) {
          se(e, { state: "fail", message: `${i("networkError")}: ${a.message}` }), H.value = { ...H.value, [e]: "fail" }, l(e), c("test-fail", { id: e, message: a.message });
        }
        await Ue();
      }
    }
    async function tt() {
      if (!(d.value || !w.value.length)) {
        d.value = !0;
        try {
          await Promise.all(w.value.map((e) => ke(e.id))), await Ue();
        } finally {
          d.value = !1;
        }
      }
    }
    async function xt(e) {
      if (S.value == null) {
        S.value = e.id, T.value = "", Y.value = "";
        try {
          const a = await fetch(`${k.apiBase}/models/${e.id}/default`, { method: "POST" });
          if (!a.ok) {
            const t = await a.json().catch(() => ({}));
            throw new Error(t.message || `HTTP ${a.status}`);
          }
          w.value = w.value.map((t) => ({ ...t, isDefault: t.id === e.id })), c("set-default", { id: e.id, model: { ...e, isDefault: !0 } });
        } catch (a) {
          T.value = `${i("saved.updateFailed")}: ${a.message}`;
        } finally {
          S.value = null;
        }
      }
    }
    async function Ct(e) {
      if (!(L.value != null || S.value != null)) {
        L.value = e.id, T.value = "", Y.value = "";
        try {
          const a = e.displayName || e.modelName, t = await fetch(`${k.apiBase}/models/${e.id}/copy`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ displayName: `${a} ${i("saved.copySuffix")}` })
          });
          if (!t.ok) {
            const ee = await t.json().catch(() => ({}));
            throw new Error(ee.message || `HTTP ${t.status}`);
          }
          const o = await t.json(), m = o.id ?? o.model?.id, E = N.value[e.id], j = O.value[e.id];
          await Z({ autoTest: !1 }), m != null && E && E.state !== "testing" ? (se(m, E), (E.state === "ok" || E.state === "fail") && (H.value = { ...H.value, [m]: E.state })) : k.autoTest && m != null && ke(m), m != null && j && j.state !== "loading" && r(m, j), c("copy", { fromId: e.id, id: m, model: o.model || { id: m } });
        } catch (a) {
          T.value = `${i("saved.updateFailed")}: ${a.message}`;
        } finally {
          L.value = null;
        }
      }
    }
    async function Mt() {
      if (!(re.value || !w.value.length)) {
        re.value = !0, T.value = "", Y.value = "";
        try {
          const e = await fetch(`${k.apiBase}/models/export`, { cache: "no-store" });
          if (!e.ok) {
            const j = await e.json().catch(() => ({}));
            throw new Error(j.message || `HTTP ${e.status}`);
          }
          const a = await e.json(), t = new Blob([JSON.stringify(a, null, 2)], { type: "application/json" }), o = URL.createObjectURL(t), m = document.createElement("a"), E = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:T]/g, "").slice(0, 14);
          m.href = o, m.download = `ai-model-form-${E}.json`, document.body.appendChild(m), m.click(), m.remove(), setTimeout(() => URL.revokeObjectURL(o), 1e3), c("export", { count: Array.isArray(a.models) ? a.models.length : w.value.length });
        } catch (e) {
          T.value = `${i("saved.updateFailed")}: ${e.message}`;
        } finally {
          re.value = !1;
        }
      }
    }
    function It() {
      X.value || U.value?.click();
    }
    async function St(e) {
      const a = e.target, t = a.files && a.files[0];
      if (a.value = "", !t) return;
      X.value = !0, T.value = "", Y.value = "";
      const o = new Set(w.value.map((m) => m.id));
      try {
        let m;
        try {
          m = JSON.parse(await t.text());
        } catch {
          throw new Error(i("saved.importInvalidJson"));
        }
        const E = Array.isArray(m) ? m : m?.models;
        if (!Array.isArray(E)) throw new Error(i("saved.importInvalidFormat"));
        const j = await fetch(`${k.apiBase}/models/import`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ models: E })
        }), ee = await j.json().catch(() => ({}));
        if (!j.ok) throw new Error(ee.message || `HTTP ${j.status}`);
        await Z({ autoTest: !1 });
        const he = ee.imported ?? 0;
        c("import", { imported: he, skipped: ee.skipped ?? 0 }), he ? k.autoTest && w.value.filter((R) => !o.has(R.id)).forEach((R) => ke(R.id)) : T.value = i("saved.importNothing");
      } catch (m) {
        T.value = `${i("saved.importFailed")}: ${m.message}`;
      } finally {
        X.value = !1;
      }
    }
    function Et(e) {
      le.value = e, clearTimeout(oe), oe = setTimeout(() => {
        le.value === e && (le.value = null);
      }, 3e3);
    }
    async function Rt(e) {
      clearTimeout(oe), le.value = null, S.value = e, T.value = "", Y.value = "";
      try {
        const a = await fetch(`${k.apiBase}/models/${e}`, { method: "DELETE" });
        if (!a.ok) {
          const t = await a.json().catch(() => ({}));
          throw new Error(t.message || `HTTP ${a.status}`);
        }
        C.value === e && (C.value = void 0), c("delete", { id: e }), await Z({ autoTest: !1 });
      } catch (a) {
        T.value = `${i("saved.updateFailed")}: ${a.message}`;
      } finally {
        S.value = null;
      }
    }
    function dt() {
      _t(() => Ke.value?.focus?.());
    }
    function ut() {
      le.value = null, C.value = null, dt();
    }
    function Ft(e) {
      le.value = null, C.value = e.id, dt();
    }
    function Be() {
      C.value = void 0;
    }
    async function Nt(e) {
      const a = C.value !== null && C.value !== void 0;
      C.value = void 0, c("save", { ...e, isEdit: a }), await Z({ autoTest: !1 }), k.autoTest && e.id != null && ke(e.id);
    }
    function ct() {
      return `ai-model-form-auto-select:${k.apiBase}`;
    }
    function vt() {
      try {
        F.value = localStorage.getItem(ct()) !== "0";
      } catch {
        F.value = !0;
      }
    }
    function Kt() {
      try {
        localStorage.setItem(ct(), F.value ? "1" : "0");
      } catch {
      }
    }
    function at() {
      ae && (clearInterval(ae), ae = null);
    }
    function Oe() {
      at();
      const e = Number(k.checkInterval);
      !F.value || !(e > 0) || (ae = setInterval(() => {
        pt();
      }, e));
    }
    function Pt() {
      F.value = !F.value, Kt(), F.value ? (Oe(), pt()) : at();
    }
    async function Ue() {
      if (!F.value || ve) return;
      const e = w.value.find((t) => t.isDefault);
      if (!e || K(e.id).state !== "fail") return;
      const a = w.value.find((t) => t.id !== e.id && K(t.id).state === "ok");
      if (a) {
        ve = !0;
        try {
          if (!(await fetch(`${k.apiBase}/models/${a.id}/default`, { method: "POST" })).ok) return;
          w.value = w.value.map((m) => ({ ...m, isDefault: m.id === a.id }));
          const o = { ...a, isDefault: !0 };
          c("set-default", { id: a.id, model: o, auto: !0 }), c("auto-switch", { from: e, to: o });
        } catch {
        } finally {
          ve = !1;
        }
      }
    }
    async function pt() {
      if (!F.value || ve || !w.value.length) return;
      const e = w.value.find((t) => t.isDefault);
      if (!e || K(e.id).state === "testing" || (await ke(e.id), K(e.id).state === "ok") || w.value.find((t) => t.isDefault)?.id !== e.id) return;
      const a = w.value.filter((t) => t.id !== e.id);
      a.length && (await Promise.all(a.map((t) => ke(t.id))), await Ue());
    }
    let mt = "", ft = !1;
    function ht(e) {
      typeof document > "u" || e === ft || (e ? (mt = document.body.style.overflow, document.body.style.overflow = "hidden") : document.body.style.overflow = mt, ft = e);
    }
    function gt(e) {
      e.key === "Escape" && C.value !== void 0 && (e.preventDefault(), Be());
    }
    return we(C, (e) => ht(e !== void 0)), we(() => k.apiBase, () => {
      w.value = [], N.value = {}, O.value = {}, z.value = {}, V.value = {}, C.value = void 0, vt(), Oe(), Z();
    }), we(() => k.theme, () => {
      z.value = {}, V.value = {};
    }), we(() => k.checkInterval, () => {
      F.value && Oe();
    }), Bt(() => {
      vt(), Z(), Oe(), window.addEventListener("keydown", gt);
    }), Ot(() => {
      clearTimeout(oe), at(), ht(!1), window.removeEventListener("keydown", gt);
    }), I({ refresh: Z, testAll: tt }), (e, a) => (u(), f("div", {
      class: "saved-wrap",
      style: _e(Ce.value)
    }, [
      n("div", po, [
        n("div", mo, [
          b(h, {
            name: "server",
            size: 16,
            color: "var(--text-dim)"
          }),
          n("span", null, g(p(i)("saved.title")), 1),
          w.value.length ? (u(), f("span", fo, g(w.value.length), 1)) : x("", !0)
        ]),
        n("div", ho, [
          n("button", {
            type: "button",
            role: "switch",
            class: q(["auto-select", { on: F.value }]),
            "aria-checked": F.value,
            title: p(i)("saved.autoSelectHint"),
            onClick: Pt
          }, [
            a[3] || (a[3] = n("span", { class: "switch" }, [
              n("span", { class: "switch-thumb" })
            ], -1)),
            n("span", null, g(p(i)("saved.autoSelect")), 1)
          ], 10, go),
          w.value.length ? (u(), f("button", {
            key: 0,
            type: "button",
            class: "btn btn-outline btn-sm",
            disabled: d.value,
            onClick: tt
          }, [
            b(h, {
              name: d.value ? "loader" : "zap",
              size: 13,
              color: "currentColor",
              class: q({ spin: d.value })
            }, null, 8, ["name", "class"]),
            W(" " + g(d.value ? p(i)("saved.testingAll") : p(i)("saved.testAll")), 1)
          ], 8, yo)) : x("", !0),
          n("button", {
            type: "button",
            class: "btn btn-outline btn-sm",
            disabled: J.value,
            onClick: a[0] || (a[0] = (t) => Z())
          }, [
            b(h, {
              name: J.value ? "loader" : "refresh",
              size: 13,
              color: "currentColor",
              class: q({ spin: J.value })
            }, null, 8, ["name", "class"]),
            W(" " + g(p(i)("saved.refresh")), 1)
          ], 8, bo),
          n("button", {
            type: "button",
            class: "btn btn-outline btn-sm btn-icon",
            title: p(i)("saved.import"),
            "aria-label": p(i)("saved.import"),
            disabled: X.value,
            onClick: It
          }, [
            b(h, {
              name: X.value ? "loader" : "upload",
              size: 13,
              color: "currentColor",
              class: q({ spin: X.value })
            }, null, 8, ["name", "class"])
          ], 8, ko),
          n("button", {
            type: "button",
            class: "btn btn-outline btn-sm btn-icon",
            title: p(i)("saved.export"),
            "aria-label": p(i)("saved.export"),
            disabled: re.value || !w.value.length,
            onClick: Mt
          }, [
            b(h, {
              name: re.value ? "loader" : "download",
              size: 13,
              color: "currentColor",
              class: q({ spin: re.value })
            }, null, 8, ["name", "class"])
          ], 8, Ao),
          n("button", {
            type: "button",
            class: "btn btn-primary btn-sm",
            onClick: ut
          }, [
            b(h, {
              name: "plus",
              size: 13,
              color: "currentColor"
            }),
            W(" " + g(p(i)("saved.add")), 1)
          ])
        ])
      ]),
      n("input", {
        ref_key: "fileInputRef",
        ref: U,
        type: "file",
        accept: ".json,application/json",
        class: "file-input",
        onChange: St
      }, null, 544),
      b(lt, { name: "banner" }, {
        default: nt(() => [
          T.value ? (u(), f("div", wo, [
            b(h, {
              name: "alertCircle",
              size: 14,
              color: "var(--error)",
              class: "error-icon"
            }),
            n("div", xo, [
              n("span", null, g(T.value), 1),
              Y.value ? (u(), f("span", Co, g(Y.value), 1)) : x("", !0)
            ])
          ])) : x("", !0)
        ]),
        _: 1
      }),
      J.value && !w.value.length ? (u(), f("div", Mo, [
        b(h, {
          name: "loader",
          size: 18,
          color: "var(--text-muted)",
          class: "spin"
        }),
        n("p", Io, g(p(i)("saved.loading")), 1)
      ])) : w.value.length ? (u(!0), f(xe, { key: 2 }, Ne(Je.value, (t) => (u(), f("section", {
        key: t.key,
        class: q(["model-group", `model-group--${t.key}`])
      }, [
        n("button", {
          type: "button",
          class: q(["group-head", { "is-collapsed": be(t.key) }]),
          "aria-expanded": !be(t.key),
          title: be(t.key) ? p(i)("saved.expand") : p(i)("saved.collapse"),
          onClick: (o) => Xe(t.key)
        }, [
          b(h, {
            name: be(t.key) ? "chevronRight" : "chevronDown",
            size: 12,
            color: "currentColor",
            class: "group-chevron"
          }, null, 8, ["name"]),
          a[4] || (a[4] = n("span", {
            class: "group-dot",
            "aria-hidden": "true"
          }, null, -1)),
          n("span", Ko, g(t.title), 1),
          n("span", Po, g(t.models.length), 1),
          n("span", Do, g(t.hint), 1)
        ], 10, No),
        be(t.key) ? x("", !0) : (u(), f(xe, { key: 0 }, [
          t.models.length ? (u(), f("div", To, [
            (u(!0), f(xe, null, Ne(t.models, (o) => (u(), f("div", {
              key: o.id,
              class: q(["model-card", {
                "is-default": o.isDefault,
                "is-dragging": G.value && G.value.id === o.id,
                "is-drag-over": me.value === o.id && G.value && G.value.id !== o.id
              }]),
              onDragover: (m) => Ee(o, t.key, m),
              onDrop: (m) => $e(o, t.key, m)
            }, [
              n("span", {
                class: "drag-handle",
                draggable: "true",
                role: "button",
                title: p(i)("saved.dragHint"),
                "aria-label": p(i)("saved.dragHint"),
                onDragstart: (m) => Ze(o, t.key, m),
                onDragend: fe
              }, [
                b(h, {
                  name: "grip",
                  size: 14,
                  color: "currentColor"
                })
              ], 40, $o),
              n("div", Bo, [
                Me(o) ? (u(), f("img", {
                  key: 0,
                  class: "model-logo",
                  src: Me(o),
                  alt: "",
                  width: "26",
                  height: "26",
                  onError: (m) => De(o)
                }, null, 40, Oo)) : (u(), f("span", Uo, g(Ge(o)), 1)),
                qe(o) ? (u(), f("span", _o, [
                  n("img", {
                    class: "model-family-logo",
                    src: qe(o),
                    alt: "",
                    width: "16",
                    height: "16",
                    onError: (m) => Ye(o)
                  }, null, 40, Ho)
                ])) : x("", !0)
              ]),
              n("div", zo, [
                n("div", jo, [
                  n("span", {
                    class: "model-name",
                    title: o.displayName || o.modelName
                  }, g(o.displayName || o.modelName), 9, Vo),
                  o.isDefault ? (u(), f("span", Qo, [
                    b(h, {
                      name: "star",
                      size: 10,
                      color: "currentColor"
                    }),
                    W(" " + g(p(i)("saved.default")), 1)
                  ])) : x("", !0),
                  n("span", {
                    class: q(["status-pill", `is-${K(o.id).state}`]),
                    title: We(o.id)
                  }, [
                    K(o.id).state === "testing" ? (u(), te(h, {
                      key: 0,
                      name: "loader",
                      size: 10,
                      color: "currentColor",
                      class: "spin"
                    })) : (u(), f("span", Go)),
                    W(" " + g(Le(o.id)) + " ", 1),
                    Ie(o.id) ? (u(), f("span", {
                      key: 2,
                      class: "status-latency",
                      title: p(i)("saved.latencyHint")
                    }, g(Ie(o.id)), 9, Wo)) : x("", !0)
                  ], 10, Yo)
                ]),
                n("div", Jo, [
                  n("span", {
                    class: "meta-model",
                    title: o.modelName
                  }, g(o.modelName), 9, Xo),
                  a[5] || (a[5] = n("span", { class: "meta-dot" }, null, -1)),
                  n("span", {
                    class: "meta-endpoint",
                    title: o.endpoint
                  }, g(o.endpoint), 9, Zo)
                ]),
                o.apiKeyMasked ? (u(), f("div", el, [
                  b(h, {
                    name: "key",
                    size: 11,
                    color: "var(--text-muted)"
                  }),
                  n("span", null, g(o.apiKeyMasked), 1)
                ])) : x("", !0),
                $(o.id) ? (u(), f("div", {
                  key: 1,
                  class: q(["model-quota", `is-${Re(o.id).state}`]),
                  title: ie(o.id)
                }, [
                  b(h, {
                    name: "wallet",
                    size: 11,
                    color: "currentColor"
                  }),
                  n("span", null, g($(o.id)), 1)
                ], 10, tl)) : x("", !0),
                K(o.id).state === "fail" && K(o.id).message ? (u(), f("div", {
                  key: 2,
                  class: "status-msg",
                  title: K(o.id).message
                }, g(K(o.id).message), 9, al)) : x("", !0)
              ]),
              n("div", ol, [
                o.isDefault ? x("", !0) : (u(), f("button", {
                  key: 0,
                  type: "button",
                  class: "icon-btn",
                  title: p(i)("saved.setDefault"),
                  "aria-label": p(i)("saved.setDefault"),
                  disabled: S.value === o.id,
                  onClick: (m) => xt(o)
                }, [
                  b(h, {
                    name: "star",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, ll)),
                n("button", {
                  type: "button",
                  class: "icon-btn",
                  title: p(i)("saved.test"),
                  "aria-label": p(i)("saved.test"),
                  disabled: K(o.id).state === "testing",
                  onClick: (m) => ke(o.id)
                }, [
                  b(h, {
                    name: K(o.id).state === "testing" ? "loader" : "zap",
                    size: 14,
                    color: "currentColor",
                    class: q({ spin: K(o.id).state === "testing" })
                  }, null, 8, ["name", "class"])
                ], 8, nl),
                n("button", {
                  type: "button",
                  class: "icon-btn",
                  title: p(i)("saved.edit"),
                  "aria-label": p(i)("saved.edit"),
                  onClick: (m) => Ft(o)
                }, [
                  b(h, {
                    name: "edit",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, sl),
                n("button", {
                  type: "button",
                  class: "icon-btn",
                  title: p(i)("saved.copy"),
                  "aria-label": p(i)("saved.copy"),
                  disabled: L.value === o.id || S.value === o.id,
                  onClick: (m) => Ct(o)
                }, [
                  b(h, {
                    name: L.value === o.id ? "loader" : "copy",
                    size: 14,
                    color: "currentColor",
                    class: q({ spin: L.value === o.id })
                  }, null, 8, ["name", "class"])
                ], 8, il),
                pe(o) ? (u(), f("a", {
                  key: 1,
                  class: "icon-btn",
                  href: pe(o),
                  target: "_blank",
                  rel: "noopener noreferrer",
                  title: p(i)("saved.usagePage"),
                  "aria-label": p(i)("saved.usagePage")
                }, [
                  b(h, {
                    name: "externalLink",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, rl)) : x("", !0),
                le.value === o.id ? (u(), f("button", {
                  key: 2,
                  type: "button",
                  class: "confirm-btn",
                  onClick: (m) => Rt(o.id)
                }, g(p(i)("saved.confirmDelete")), 9, dl)) : (u(), f("button", {
                  key: 3,
                  type: "button",
                  class: "icon-btn danger",
                  title: p(i)("saved.delete"),
                  "aria-label": p(i)("saved.delete"),
                  onClick: (m) => Et(o.id)
                }, [
                  b(h, {
                    name: "trash",
                    size: 14,
                    color: "currentColor"
                  })
                ], 8, ul))
              ])
            ], 42, Lo))), 128))
          ])) : (u(), f("div", qo, g(t.empty), 1))
        ], 64))
      ], 2))), 128)) : (u(), f("div", So, [
        n("div", Eo, [
          b(h, {
            name: "cpu",
            size: 22,
            color: "var(--text-muted)"
          })
        ]),
        n("p", Ro, g(p(i)("saved.empty")), 1),
        n("p", Fo, g(p(i)("saved.emptyHint")), 1),
        n("button", {
          type: "button",
          class: "btn btn-primary btn-sm",
          onClick: ut
        }, [
          b(h, {
            name: "plus",
            size: 13,
            color: "currentColor"
          }),
          W(" " + g(p(i)("saved.add")), 1)
        ])
      ])),
      (u(), te(Ut, { to: "body" }, [
        b(lt, { name: "modal" }, {
          default: nt(() => [
            C.value !== void 0 ? (u(), f("div", {
              key: 0,
              class: "modal-overlay",
              style: _e(Ce.value),
              onMousedown: _(Be, ["self"])
            }, [
              n("div", {
                ref_key: "modalRef",
                ref: Ke,
                class: "modal-card",
                role: "dialog",
                "aria-modal": "true",
                "aria-label": ne.value,
                tabindex: "-1"
              }, [
                n("div", vl, [
                  n("span", pl, [
                    b(h, {
                      name: C.value === null ? "plus" : "edit",
                      size: 15,
                      color: "var(--text-dim)"
                    }, null, 8, ["name"]),
                    W(" " + g(ne.value), 1)
                  ]),
                  n("button", {
                    type: "button",
                    class: "icon-btn",
                    title: p(i)("saved.close"),
                    "aria-label": p(i)("saved.close"),
                    onClick: Be
                  }, [
                    b(h, {
                      name: "close",
                      size: 15,
                      color: "currentColor"
                    })
                  ], 8, ml)
                ]),
                n("div", fl, [
                  (u(), te(uo, {
                    key: C.value ?? "__new__",
                    "api-base": v.apiBase,
                    initial: Pe.value,
                    theme: v.theme,
                    locale: v.locale,
                    "saved-models": w.value,
                    "saved-providers": de.value,
                    onSave: Nt,
                    onCancel: Be,
                    onTestSuccess: a[1] || (a[1] = (t) => c("test-success", t)),
                    onTestFail: a[2] || (a[2] = (t) => c("test-fail", t))
                  }, null, 8, ["api-base", "initial", "theme", "locale", "saved-models", "saved-providers"]))
                ])
              ], 8, cl)
            ], 36)) : x("", !0)
          ]),
          _: 1
        })
      ]))
    ], 4));
  }
}, yl = /* @__PURE__ */ st(hl, [["__scopeId", "data-v-b2589415"]]);
export {
  uo as AddModelForm,
  yl as SavedModelList,
  h as SvgIcon,
  Ht as icons
};
