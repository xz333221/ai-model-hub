# AI Model Hub · 模型配置中心

把各家供应商的模型、Token Plan 和凭据集中管在一处，并通过一把「中心密钥」对外提供 OpenAI 兼容接口——
其它设备/应用不用再各自配置一遍供应商 Key。

- 管理界面：`https://ai.flowdash.cn`
- 对外 API：`https://ai.flowdash.cn/v1`（`Authorization: Bearer ak_...`）

## 功能

| 模块 | 说明 |
| --- | --- |
| 总览 | 模型连通情况、平均延迟、24h/7d 调用量、异常与即将到期套餐 |
| 模型 | 搜索/筛选、卡片与表格视图、详情抽屉（延迟趋势）、连通性测试、默认模型、启停 |
| 套餐 | Token Plan / 订阅 / 按量 / 免费额度：额度、价格、续费与到期时间、归属模型 |
| 访问密钥 | 中心密钥签发（只显示一次）、权限 scope、限定模型范围、到期时间、轮换、停用、每密钥用量 |
| 调用日志 | 按密钥/模型/状态/时间筛选，分页，含耗时、token、来源 IP |
| 安全 | IP 白名单（IP / CIDR，回环始终放行）、管理密码修改、会话信息 |
| 接入指南 | 可直接复制的 curl / Python / Node 示例 |
| 系统 | 与 zen-gitsync 双向同步（回写前自动备份）、备份导出、日志清理 |
| 我的 AI | 多用户邀请码注册登录；一次性绑定码绑定电脑设备；WebSocket 设备中继，手机端查看会话与流式聊天（入口 `/my`） |

添加模型时复用 `ai-model-form` 的 `AddModelForm`（含「复用已添加供应商」自动填充 Key），模型列表的
`/api/ai-model/*` 兼容路由由本服务接管。

## 对外 API

| 方法 | 路径 | 权限 | 说明 |
| --- | --- | --- | --- |
| GET | `/v1/models` | `models:read` | 可用模型（OpenAI 兼容） |
| GET | `/v1/providers` | `models:read` | 供应商与模型分组 |
| GET | `/v1/models/{id}` | `models:read` | 单个模型详情 |
| GET | `/v1/usage` | `models:read` | 该密钥的调用统计 |
| POST | `/v1/chat/completions` | `chat:invoke` | 调用模型，支持 `stream: true`（SSE 逐块透传） |
| POST | `/v1/messages` | `chat:invoke` | Anthropic Messages 协议兼容（Claude Code 等），支持 `stream: true` |
| POST | `/v1/messages/count_tokens` | `chat:invoke` | 按字符粗略估算输入 token（不调上游） |
| GET | `/health` | 公开 | 健康检查 |

- 真实供应商 Key 永不出库，客户端只拿到中心密钥
- 每把密钥默认 120 次/分钟限流，响应头带 `X-RateLimit-*`
- 开启 IP 白名单后，非白名单 IP 访问 `/api/*` 与 `/v1/*` 一律 403

## 运行

```bash
npm install
node scripts/build.mjs     # 复制 ai-model-form / Vue 产物到 public/vendor
npm start                  # 默认 127.0.0.1:8790，可用 PORT 覆盖
npm test
```

首次启动会在 `data/.env` 生成管理密码（`HUB_INITIAL_PASSWORD`），哈希存 `HUB_ADMIN_PASSWORD_HASH`；
之后可在「安全」页改密码。数据在 `data/hub.sqlite`（Node 内置 `node:sqlite`，无需编译依赖）。

## 接入 Claude Code / Anthropic 协议客户端

中心在 `/v1/messages` 提供 Anthropic Messages 协议兼容层，把 Anthropic 请求翻译成上游的
OpenAI `chat/completions`，再把响应（含 SSE 流与工具调用）翻译回 Anthropic 格式。

- 端点：`POST https://ai.flowdash.cn/v1/messages`、`POST https://ai.flowdash.cn/v1/messages/count_tokens`
- 鉴权：`Authorization: Bearer ak_...`（或 `x-api-key: ak_...`），需要 `chat:invoke` 权限
- 模型名：直接填模型中心里的 model 名（如 `deepseek-v4-1-flash-261214`）；`claude-*` 开头的名字
  找不到时会自动回落到默认启用模型，方便 Claude Code 的后台小任务

支持的翻译范围：`system`（字符串或块数组）、`messages` 中的文本 / 图片（base64、url）/
`tool_use` / `tool_result`（含 `is_error`）、`tools` / `tool_choice`、`max_tokens`、`temperature`、
`top_p`、`stop_sequences`、`stream`；`thinking`、`metadata`、`top_k` 等字段会被忽略。流式输出按
`message_start → content_block_* → message_delta → message_stop` 事件序列返回，上游错误统一转成
Anthropic `{type:"error", error:{type, message}}` 形状。

Claude Code 接入（设置环境变量后完全跳过登录，无需 `/login`）：

```bash
export ANTHROPIC_BASE_URL=https://ai.flowdash.cn
export ANTHROPIC_AUTH_TOKEN=ak_你的中心密钥
export ANTHROPIC_MODEL=deepseek-v4-1-flash-261214
export ANTHROPIC_SMALL_FAST_MODEL=deepseek-v4-1-flash-261214
export CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1
claude -p "你好，用一句话介绍你自己"
```

PowerShell：

```powershell
$env:ANTHROPIC_BASE_URL = "https://ai.flowdash.cn"
$env:ANTHROPIC_AUTH_TOKEN = "ak_你的中心密钥"
$env:ANTHROPIC_MODEL = "deepseek-v4-1-flash-261214"
$env:ANTHROPIC_SMALL_FAST_MODEL = "deepseek-v4-1-flash-261214"
$env:CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC = "1"
echo "你好" | claude -p - --output-format json
```

## 部署

- 由 `FlowdashSites` 计划任务保活：`touch ~/.flowdash-restart-ai-hub && schtasks /run /tn FlowdashSites`
- 本机 nginx `conf/sites/ai.conf` 反代到 `127.0.0.1:8790`，用 `realip` 模块还原转发机写入的真实客户端 IP；
  `/ws/device`（设备长连接）与聊天 SSE 依赖 `Upgrade`/`Connection` 头与 `proxy_read_timeout 3600s`

## 我的 AI 设备中继

- 入口：`https://ai.flowdash.cn/my`（管理端侧边栏「我的 AI」，或登录页底部入口）
- 注册需要管理员在「安全 → 我的 AI 注册邀请码」生成的邀请码；登录态落库 `user_sessions`，TTL 30 天
- 页面布局对齐 g UI（zen-gitsync）：桌面宽屏（≥1024px）为三栏「设备 / 会话列表 / 聊天主区」，手机与窄屏为单栏分屏
- 聊天界面直接用 g UI 同款组件库 `zen-ai-chat-ui`（ChatContainer）；`/my` 是单独的打包产物：`npm run build` 用 esbuild 把 `public/app/my/entry.js` 打成 `my-bundle.js + my-bundle.css`（含 Vue 与 shiki 精简版，mermaid 用空实现降级不打包）
- 聊天页上方可切 **Agent 引擎 / 模型**：数据来自设备端 `agent.options`（引擎清单 + 本机 config.json 里的模型），`chat` 请求会带 `engine`（仅新建会话生效，已有会话由服务端锁定）/ `model`；旧版设备端没有 `agent.options` 时选择器自动隐藏
- 设备端（zen-gitsync）协议契约见 [`docs/device-relay-protocol.md`](docs/device-relay-protocol.md)
- 联调用模拟设备：`node scripts/mock-device.mjs --url http://127.0.0.1:8790 --code <绑定码>`
