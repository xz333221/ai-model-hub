# 我的 AI · 设备中继协议（device-relay-protocol）

本文是 **设备端（zen-gitsync / `g ai`）** 与 **AI Model Hub（本服务，ai.flowdash.cn）** 之间的实现契约。
设备端主动出站连接 Hub，把本机的项目、会话和聊天能力暴露给已在 Hub 登录的用户；
用户在手机/浏览器里通过 Hub 的转发接口访问自己绑定的设备。

- Hub 基础地址：`https://ai.flowdash.cn`（本机 `http://127.0.0.1:8790`）
- 协议版本：`v1`（`hello.device` 里可带 `protocolVersion: 1`，Hub 当前不做版本校验）
- 依赖：设备端只需一个 WebSocket 客户端（Node 可用 `ws`），所有通道都是标准 RFC6455。

---

## 1. 绑定流程

### 1.1 用户在网页生成一次性绑定码

1. 用户在 `https://ai.flowdash.cn/my` 登录（多用户账号，见 `/api/auth/*`）。
2. 网页调用 `POST /api/user/devices/bind-code`（用户鉴权）：
   ```json
   { "code": "K7M2QX9P", "expiresAt": "2026-12-26T10:20:00.000Z", "ttlMs": 600000 }
   ```
   - `code`：8 位易读字符（字母表 `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`，不含 `0/O/1/I`），**一次性**，10 分钟有效。
   - 用户在电脑上的 `g ui` 设置界面填「网站地址」和这个绑定码。

### 1.2 设备端凭绑定码换设备令牌

`POST {hub}/api/device/bind`，`Content-Type: application/json`，**不需要用户登录**：

```json
// 请求
{
  "code": "K7M2QX9P",
  "name": "我的工作电脑",
  "platform": "win32",
  "version": "2.3.0",
  "hostname": "desk-01"
}
// 201 响应
{
  "ok": true,
  "deviceId": "dev-1a2b3c4d5e6f",
  "deviceToken": "dt_3f9d...（64 位十六进制）",
  "device": { "id": "dev-1a2b3c4d5e6f", "name": "我的工作电脑", "platform": "win32", "version": "2.3.0", "hostname": "desk-01", "createdAt": "...", "lastSeenAt": "" }
}
```

- `deviceToken` **只在这次响应里返回明文**，Hub 只存 SHA-256 哈希；设备端必须持久化保存。
- 错误：`400 { "message": "绑定码无效" | "绑定码已被使用" | "绑定码已过期" | "请填写绑定码" }`；`429` 被限流。
- 绑定码使用后立即失效；一个绑定码只能创建一台设备。
- 同一台电脑重新绑定会在 Hub 生成一条新设备记录，旧设备记录可在网页里删除。

### 1.3 建立长连接

```
ws(s)://{hub-host}/ws/device?token={deviceToken}
```

- 生产环境必须用 `wss://`（`https://ai.flowdash.cn` → `wss://ai.flowdash.cn/ws/device?token=...`）。
- 令牌也可以放在 `Authorization: Bearer {deviceToken}` 请求头（二选一，query 更常见）。
- 令牌无效/设备已解绑：握手直接返回 `HTTP 401`，连接被关闭。设备端应停止重试并提示用户重新绑定。
- 连接成功 = 设备「在线」。断开 = 离线（Hub 记录 `last_seen_at`）。
- 设备端断线后应指数退避重连（例如 1s → 2s → 4s … 上限 30s）。同一设备重新连接时，Hub 会主动断开旧连接。

---

## 2. 消息格式

所有消息都是 UTF-8 JSON 文本帧，顶层必须有 `type`。一次请求由 `req.id` 关联所有 `stream` / `res`。

### 2.1 设备 → Hub：`hello`（连接后立即发送）

```json
{ "type": "hello", "device": { "name": "我的工作电脑", "platform": "win32", "version": "2.3.0", "hostname": "desk-01" } }
```

Hub 会用非空字段更新设备展示信息（`name` 会被设备上报的名字覆盖，用户之后可在网页改名）。

### 2.2 Hub → 设备：`ping` / 设备 → Hub：`pong`

```json
{ "type": "ping" }                      // Hub 每 30 秒发一次
{ "type": "pong" }                      // 设备必须立即回（不要等异步任务）
```

- 设备端收到任何消息都应尽快处理；`ping` 的 `pong` 必须在事件循环里直接回复。
- **60 秒内没有收到 `pong`**，Hub 会判定设备失联：断开连接、标记离线、并让所有挂起请求失败（503）。流式聊天期间也必须照常回 `pong`。
- 设备也可以主动发 `{ "type": "ping" }`，Hub 回 `{ "type": "pong", "ts": 1234567890 }`。

### 2.3 Hub → 设备：请求

```json
{ "type": "req", "id": "r12-a1b2c3d4", "method": "sessions.list", "params": { "q": "部署", "limit": 50 } }
```

`id` 由 Hub 生成，设备原样带回。`params` 总是对象（可能为 `{}`）。

### 2.4 设备 → Hub：流式事件（0..n 个）

```json
{ "type": "stream", "id": "r12-a1b2c3d4", "event": { "type": "delta", "text": "好的，" } }
```

同一 `id` 可以先发任意多个 `stream`，最后必须发一个 `res`。`event` 是不透明对象，Hub 原样转发给浏览器；约定的 `event.type` 见 §4。

### 2.5 设备 → Hub：最终响应

```json
{ "type": "res", "id": "r12-a1b2c3d4", "ok": true, "data": { "sessions": [] } }
{ "type": "res", "id": "r12-a1b2c3d4", "ok": false, "error": { "message": "会话不存在", "status": 404, "code": "session_not_found" } }
```

- `ok:false` 时 `error.status` 建议用 4xx/5xx；Hub 把它作为浏览器 HTTP 状态码透传（缺省 502）。
- Hub 对每个 `req` 默认 **60 秒**内必须收到 `res`（`chat` 为 10 分钟），超时返回 504 并丢弃该 `id`。
- 连接断开时，Hub 会让所有未完成请求立即以 503 失败。

---

## 3. 设备端方法清单

以下返回结构即 `res.data`，也是浏览器转发接口的响应 JSON（Hub 不做二次包装）。
所有时间字段用 ISO 8601 字符串。

### 3.1 `ping`

- 参数：`{}`
- 返回：`{ "ts": 1735200000000 }`（毫秒时间戳）

### 3.2 `projects.list`

- 参数：`{}`
- 返回：
  ```json
  {
    "projects": [
      { "path": "/home/me/work/demo", "name": "demo", "lastActiveAt": "2026-12-26T09:00:00.000Z" }
    ]
  }
  ```
- `path` 必填且唯一（会话按它分组）；`name` 缺省时前端用路径最后一段。按最近活跃倒序返回。

### 3.3 `sessions.list`

- 参数：`{ "project"?: string, "q"?: string, "limit"?: number }`
  - `project`：按项目路径过滤；不传返回全部项目。
  - `q`：按标题/内容关键字过滤（大小写不敏感）。
  - `limit`：最多返回条数（缺省 100）。
- 返回：
  ```json
  {
    "sessions": [
      {
        "id": "sess-001",
        "title": "排查部署脚本失败",
        "projectPath": "/home/me/work/demo",
        "projectName": "demo",
        "preview": "最后一条消息摘要（可选）",
        "messageCount": 12,
        "createdAt": "2026-12-26T09:00:00.000Z",
        "updatedAt": "2026-12-26T09:05:00.000Z"
      }
    ]
  }
  ```
- `id`、`title`、`projectPath`、`updatedAt` 必填；其余可选。按 `updatedAt` 倒序。

### 3.4 `sessions.get`

- 参数：`{ "sessionId": string }`
- 返回：
  ```json
  {
    "session": {
      "id": "sess-001", "title": "排查部署脚本失败",
      "projectPath": "/home/me/work/demo", "projectName": "demo",
      "createdAt": "2026-12-26T09:00:00.000Z", "updatedAt": "2026-12-26T09:05:00.000Z"
    },
    "messages": [
      { "id": "m1", "role": "user", "content": "帮我看看部署脚本", "createdAt": "2026-12-26T09:00:00.000Z" },
      { "id": "m2", "role": "assistant", "content": "好的，先看日志……", "createdAt": "2026-12-26T09:00:02.000Z" }
    ]
  }
  ```
- `role` 取 `user` / `assistant` / `system`；`content` 为 Markdown 文本（可含代码块）。会话不存在时 `ok:false, error.status=404`。
- 带图片的消息额外有 `attachments`（可选）：`[{ "id", "name", "size", "type", "preview" }]`，`preview` 是图片的
  dataURL（设备端从会话记录里的 `image_url` 部件还原）。只发图没写字的用户消息 `content` 为空串，但会带上 `attachments`。

### 3.5 `sessions.delete`

- 参数：`{ "sessionId": string }`
- 返回：`{ "ok": true }`；不存在返回 404。

### 3.6 `sessions.update`

- 参数：`{ "sessionId": string, "patch": { "title"?: string, ... } }`
- 返回：`{ "session": { ...更新后的会话对象（至少含 id、title） } }`

### 3.7 `chat`

- 参数：
  ```json
  {
    "sessionId": "sess-001",          // 可选：不传表示新建会话
    "projectPath": "/home/me/work/demo", // 新建会话时的目标项目；已有会话可省略
    "text": "继续说说步骤 2",           // 必填；带 attachments 时可以为空串（只发图片）
    "attachments": [                   // 可选：随消息上传的附件
      { "name": "截图.png", "type": "image/png", "dataUrl": "data:image/png;base64,iVBOR..." }
    ],
    "engine": "gai",                   // 可选：Agent 引擎（只在新建会话时生效）
    "model": "deepseek-v4.1-flash"     // 可选：设备端 agent.options.models 里的 model
  }
  ```
- 行为：设备端把用户消息写入会话并驱动本机 AI 生成回复；生成过程中通过 `stream` 推事件，最后用 `res` 结束。
- `attachments`：**图片走多模态** —— `dataUrl` 以 `data:image/…;base64,` 开头的项由设备端原样塞进本机
  `/api/agent/chat` 的 `images[]`，模型直接"看"；其它 `data:<mime>;base64,<payload>` 的项落盘后只把
  绝对路径写进本轮 system 提示（模型需要时用工具自己读）。不是 base64 dataURL 的项直接忽略。
  上限：单轮最多 10 个附件、dataURL 总长 30MB（Hub 侧再限 6 张 / 24MB，超了返回 413）。
  老版本设备端不认识这个字段（会忽略），这时图片不会进模型上下文。
- 建议的流式事件（`event`）：
  ```json
  { "type": "delta", "text": "地球" }                         // 增量文本，前端追加到当前助手气泡
  { "type": "message", "message": { "id":"m3","role":"assistant","content":"完整内容","createdAt":"..." } } // 可选：整条消息落地/替换当前气泡
  { "type": "status", "status": "thinking" | "running" | "done", "text": "可选提示" } // 可选：状态提示
  { "type": "error", "message": "上游失败原因" }               // 可选：生成中途出错（之后仍应发 res）
  ```
  前端对未知 `event.type` 忽略；`delta` 的 `text` 是必须支持的字段。
- 最终 `res`：
  ```json
  {
    "sessionId": "sess-001",                 // 必填，新建时返回新会话 id
    "message": { "id": "m3", "role": "assistant", "content": "完整回复", "createdAt": "..." }, // 可选
    "session": { "id": "sess-001", "title": "…", "projectPath": "…" } // 可选
  }
  ```
  最简实现可以只发 `delta` 事件 + `res { "sessionId": "..." }`。

### 3.8 `abort`

- 参数：`{ "sessionId"?: string }`
- 行为：停止该会话（不传则停止最近一个）正在进行的生成；设备端应尽快结束对应 `chat` 的 `res`（`ok:true` 即可），并回复本方法的 `res { "ok": true }`。
- 返回：`{ "ok": true }`

---

## 4. 浏览器侧转发接口（Hub 提供）

所有接口要求用户登录：Cookie `hub_user_token`（httpOnly，注册/登录时下发）或 `Authorization: Bearer us_...`。
只能操作**当前用户自己的**设备：设备不存在或不属于当前用户 → `404 { "message": "设备不存在" }`。

| 方法 | 路径 | 映射设备方法 / 说明 |
| --- | --- | --- |
| GET | `/api/user/devices/:id/projects` | `projects.list`，params `{}` |
| GET | `/api/user/devices/:id/sessions?project=&q=&limit=` | `sessions.list` |
| GET | `/api/user/devices/:id/agent-options` | `agent.options`：`{ engines: [{ id, name }], models: [{ model, name, isDefault }] }` |
| GET | `/api/user/devices/:id/sessions/:sessionId` | `sessions.get` |
| DELETE | `/api/user/devices/:id/sessions/:sessionId` | `sessions.delete` |
| PUT | `/api/user/devices/:id/sessions/:sessionId` | `sessions.update`，body 整体（或 `{patch:{...}}`）作为 `patch` |
| POST | `/api/user/devices/:id/chat` | `chat`，body 原样作为 params（`text` 必填）→ **SSE** |
| POST | `/api/user/devices/:id/abort` | `abort`，body `{ sessionId? }` |

响应体 = 设备端 `res.data`（成功时 HTTP 200）。

### 4.1 错误码

| HTTP | 场景 | 响应 |
| --- | --- | --- |
| 400 | 参数不合法（如 `text` 为空） | `{ "message": "..." }` |
| 401 | 未登录 / 登录过期 | `{ "message": "请先登录" }` |
| 404 | 设备/会话不存在或不属于自己 | `{ "message": "设备不存在" }`（设备端 404 原样透传） |
| 429 | 登录/注册/绑定限流 | `{ "message": "操作过于频繁…" }`，带 `Retry-After` |
| 503 | 设备不在线 / 连接断开 / 心跳超时 | `{ "message": "设备不在线" }` |
| 504 | 设备 60 秒内没有响应 | `{ "message": "设备响应超时" }` |
| 502 或设备端给的 4xx/5xx | 设备返回 `ok:false` | `{ "message": "<error.message>" }` |

### 4.2 聊天 SSE 格式（`POST /api/user/devices/:id/chat`）

- 请求体：`{ sessionId?, projectPath?, text, engine?, model?, ... }`（`engine` 只在新建会话时生效；`model` 是设备端 `agent.options.models` 里的 `model` 值）；成功返回 `Content-Type: text/event-stream; charset=utf-8` 并带 `Cache-Control: no-cache`、`X-Accel-Buffering: no`（nginx 不缓冲）。
- 若设备不在线，在建立 SSE 之前直接返回 `503 application/json { "message": "设备不在线" }`。
- 流内每个事件是一行 `data: <JSON>\n\n`，按顺序：
  1. 设备发来的每个 `stream.event` 原样输出：`data: {"type":"delta","text":"地球"}\n\n`
  2. 设备 `res` 成功后输出最终结果：`data: {"type":"result","data":{...res.data}}\n\n`
  3. 结束标记：`data: [DONE]\n\n`
  4. 若设备报错、超时或中途断开：输出 `data: {"type":"error","message":"...","status":503}\n\n`，再输出 `data: [DONE]\n\n`。
- 浏览器中途断开连接（或用户点「停止生成」）：Hub 对设备发送 `abort { sessionId }`（若有 sessionId）。
- SSE 不会因为单个 `stream` 事件结束而关闭，必须读到 `[DONE]` 才算完成。

---

## 5. 设备端最小实现清单

1. `POST /api/device/bind` 用绑定码换 `deviceId` + `deviceToken`，落盘保存。
2. 连接 `wss://<host>/ws/device?token=<deviceToken>`，open 后立即发 `hello`。
3. 收到 `ping` 立刻回 `pong`；连接断开后指数退避重连（401 除外）。
4. 收到 `req`：按 `method` 分发，处理完回 `res`（同一 `id`）；`chat` 过程中先发若干 `stream` 再发 `res`。
5. 聊天生成期间保持响应 `ping`（不要在生成循环里阻塞事件循环）。
6. 所有 `res` 的 `id` 必须与 `req.id` 完全一致；未知 `method` 回 `ok:false, status:400`。

参考实现：仓库内 `scripts/mock-device.mjs`（仅用于联调/测试，覆盖全部方法与心跳）。
