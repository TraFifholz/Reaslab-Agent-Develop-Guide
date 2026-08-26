# 规范 B：其他 Agent 通过 ReasLab ACP 接入

版本：v0.1（评审稿）  
接入路线 ID：`acp-stdio-v1`  
协议剖面名：`ReasLab ACP Profile 1`

## 1. 范围

本路线适用于具有独立运行时的 Agent。外部团队负责实现一个 ACP Agent 进程；ReasLab 负责在项目容器中启动该进程、转发 JSON-RPC 消息、注册产品信息并提供平台能力。

本规范固定以下兼容面：

```text
JSON-RPC 2.0
  + newline-delimited JSON over process stdin/stdout
  + ACP protocolVersion = 1
  + ReasLab container/workspace/provider/security profile
```

上游 Agent Client Protocol 会继续演进。ReasLab v0.1 不自动采用上游新增或 v2 方法；外部 Agent 必须以本规范和交付时冻结的 Developer Kit version/digest 为准。上游文档可作为背景参考：[Agent Client Protocol](https://agentclientprotocol.com/)。

## 2. 运行与容器合同

### 2.1 平台启动方式

ReasLab 将：

1. 以非 root 用户启动一个长期存活的 OCI 容器；
2. 将项目 workspace 以读写方式挂载到容器内的绝对路径；
3. 注入 `PROJECT_WORKSPACE`、平台后端地址和经过批准的短期运行凭据；
4. 在该容器内以 `docker exec -i` 等价方式，从 `acp-profile.yaml` 声明的 `workdir` 执行 `command`；
5. 把进程 stdin/stdout 与 ReasLab ACP 连接绑定，单独收集 stderr。

因此：

- Dockerfile 的 `CMD`/`ENTRYPOINT` 不能作为唯一启动方式；
- `acp-profile.yaml.runtime.command` 和 `workdir` 是权威接入合同；
- 镜像必须允许指定的非 root 用户读取程序并写入获批目录；
- Agent 进程必须支持无 TTY、无 GUI、无人工终端输入运行；
- workspace 的绝对路径可能因环境或项目变化，不能硬编码。

### 2.2 基础镜像要求

镜像必须：

- 支持目标环境 `linux/amd64`；如另行要求，再提供其他架构；
- 固定基础镜像 digest 和全部依赖 lockfile；
- 不在启动时从浮动 URL 下载未声明代码或模型；
- 能以 UID/GID `1000:1000` 或平台分配的其他非 root 身份运行；
- 对 `SIGTERM`、stdin EOF 和子进程退出有明确清理行为；
- 提供离线或受控网络条件下的健康检查；
- 不把日志写到 stdout。

资源上限由环境控制，不是镜像承诺。外部团队必须在 `acp-profile.yaml` 声明最小/推荐 CPU、内存、磁盘、启动时间和单轮最大时长。

## 3. 传输合同

### 3.1 Framing

- stdin：每行一个完整 UTF-8 JSON-RPC 2.0 message；
- stdout：每行一个完整 UTF-8 JSON-RPC 2.0 message；
- stdout 不得包含 banner、日志、进度文本、ANSI 控制符或多行 pretty JSON；
- stderr 可写脱敏日志，但必须限速、可截断，并且不能改变协议行为；
- 收到未知方法时返回 JSON-RPC `-32601`；
- params 非法时返回 `-32602`；
- 内部错误返回 `-32603` 或项目冻结的安全错误码；
- response 的 `id` 必须与 request 精确对应；notification 不得返回 response。

### 3.2 顺序和并发

- 同一 session 内的 update 必须保持发送顺序；
- `session/prompt` 的终态 response 必须在该轮最后一个 update 之后发送；
- 每个 prompt request 恰好有一个 response 或明确的连接级失败；
- Agent 可以支持多个 session，但状态、文件临时目录、缓存和取消 token 必须按 session 隔离；
- v0.1 不要求在同一 session 内并行处理多个 prompt。收到重入请求时必须排队或返回稳定错误，不能静默覆盖。

## 4. BASELINE 方法

生产接入必须实现以下方法：

| 方向 | 方法 | 要求 |
| --- | --- | --- |
| Client → Agent | `initialize` | 必须；协商 protocolVersion 和能力 |
| Client → Agent | `authenticate` | 必须提供兼容处理；真正需要认证时才在 `authMethods` 声明 |
| Client → Agent | `session/new` | 必须；返回唯一 sessionId |
| Client → Agent | `session/load` | 生产必须；恢复既有会话或由批准的内部 adapter 提供等价恢复 |
| Client → Agent | `session/prompt` | 必须；接受 ContentBlock 数组并流式更新 |
| Client → Agent | `session/cancel` | 必须；同时兼容带 id 的 request 和无 id 的 notification |
| Agent → Client | `session/update` | 必须至少支持文本输出；其他 update 按能力声明 |

`session/set_mode`、MCP 连接、client fs/terminal、permission request 和 ReasLab 扩展属于 `OPTIONAL`；只有双方冻结 schema 和验收案例后才能依赖。

## 5. 初始化

ReasLab 发送：

```json
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":1,"clientCapabilities":{"fs":{"readTextFile":false,"writeTextFile":false},"terminal":false}}}
```

最小合规响应：

```json
{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":1,"agentCapabilities":{"loadSession":true,"promptCapabilities":{"audio":false,"embeddedContext":true,"image":false}}}}
```

要求：

- 响应 `protocolVersion` 必须为 `1`；
- `loadSession: true` 时必须真实实现；
- Agent 至少支持 `text` 和 `resource_link` 输入；
- 只有真实支持时才能声明 image、audio、embedded context 或 MCP 能力；
- 未知 `_meta` 必须安全忽略；未知非扩展字段不得导致进程崩溃；
- Agent 可以在 response `_meta` 中声明已冻结的 ReasLab 扩展，但不能私自发明会影响基础流程的必需字段。

### 5.1 Authentication 兼容

平台凭据和 Agent 自身登录是不同概念。

- 如果 Agent 不需要独立登录，`authMethods` 应省略或为空；
- 即使不需要登录，Agent 也必须对 ReasLab 兼容调用 `authenticate({"methodId":"llm-gateway"})` 安全返回空结果；
- 如果 Agent 需要独立认证，必须在 initialize 中公开声明 auth method，并在交付合同中说明凭据 owner、存储、刷新、撤销和多租户隔离；
- 不允许把用户长期 refresh token 放入 ACP `_meta`、源码、普通环境变量文档或聊天历史；
- 需要新增登录 UI 或 credential broker 时，属于 ReasLab 平台变更，不能由 Agent 自行绕过。

兼容响应示例：

```json
{"jsonrpc":"2.0","id":2,"result":{}}
```

## 6. Session

### 6.1 创建

请求：

```json
{"jsonrpc":"2.0","id":3,"method":"session/new","params":{"cwd":"","mcpServers":[]}}
```

响应：

```json
{"jsonrpc":"2.0","id":3,"result":{"sessionId":"8cf941a4-6b50-4fdb-a1ab-44ec6656a405"}}
```

要求：

- `sessionId` 在 Agent 实例/持久化域内唯一；
- 当 `cwd` 为空时，Agent 必须使用进程当前工作目录或 `PROJECT_WORKSPACE`，不能把空字符串解释为宿主根目录；
- 非空 `cwd` 必须按交付的 workspace policy 校验，不能逃逸项目挂载；
- `mcpServers` 为空是基础场景；未声明 MCP 能力时必须安全忽略空数组；
- session 新建不能继承其他用户、项目或 session 的消息和临时状态。

### 6.2 加载

请求：

```json
{"jsonrpc":"2.0","id":4,"method":"session/load","params":{"sessionId":"8cf941a4-6b50-4fdb-a1ab-44ec6656a405","cwd":"","mcpServers":[]}}
```

最小响应：

```json
{"jsonrpc":"2.0","id":4,"result":{}}
```

生产接入有两种批准模式：

- `native`：Agent 按 sessionId 持久化并恢复自己的状态；
- `platform-adapter`：ReasLab 的内部 adapter 创建新 Agent session，并把平台保存的历史/摘要按冻结规则重放。

外部团队必须在 `acp-profile.yaml` 选择一种并提交测试。直接 ACP 接入优先使用 `native`。`unsupported` 只允许原型，不得声明生产恢复能力。

恢复不能仅返回成功：必须证明下一轮 prompt 获得合同声明的上下文。无法恢复时返回稳定 JSON-RPC error，不得悄悄创建空会话。

## 7. Prompt 和内容块

基础请求：

```json
{"jsonrpc":"2.0","id":5,"method":"session/prompt","params":{"sessionId":"8cf941a4-6b50-4fdb-a1ab-44ec6656a405","prompt":[{"type":"text","text":"Summarize the project."}],"_meta":{"modelId":"auto","agentID":"example-agent"}}}
```

### 7.1 输入

- `prompt` 必须是 ContentBlock 数组；
- `text` 必须支持；
- `resource_link` 必须能安全解析为引用，Agent 不得假定任意 URI 可访问；
- 只有 initialize 声明后才会发送 image/audio/embedded resource；
- 所有外部路径、URI、文件名和内容都视为不可信输入；
- Agent 必须对路径遍历、symlink 逃逸、超大文件、恶意 MIME 和重复引用做限制。

### 7.2 输出更新

最小文本 update：

```json
{"jsonrpc":"2.0","method":"session/update","params":{"sessionId":"8cf941a4-6b50-4fdb-a1ab-44ec6656a405","update":{"sessionUpdate":"agent_message_chunk","content":{"type":"text","text":"The project contains..."}}}}
```

基础 UI 兼容的 update 类型：

| `sessionUpdate` | 状态 | 要求 |
| --- | --- | --- |
| `agent_message_chunk` | BASELINE | 面向用户的文本输出 |
| `agent_thought_chunk` | OPTIONAL | 只能发送适合展示的 reasoning summary，不得发送隐私链路或 Provider 原始思维内容 |
| `tool_call` | OPTIONAL | 必须有稳定 `toolCallId`、title、kind 和 status |
| `tool_call_update` | OPTIONAL | 必须引用已存在的 toolCallId，终态为 completed/failed |
| `plan` | OPTIONAL | 每次发送完整 plan 快照；不能假定所有 UI 都会展示 |
| `available_commands_update` | OPTIONAL | 命令列表是 session-scoped；不能依赖 UI 一定提供联想 |
| `current_mode_update` | OPTIONAL | 仅在 modes 已协商时使用 |

未知或未展示 update 不能承载唯一的最终答案。用户必须能从 `agent_message_chunk` 和 prompt 终态理解结果。

### 7.3 Prompt 终态

所有 updates 结束后，返回：

```json
{"jsonrpc":"2.0","id":5,"result":{"stopReason":"end_turn"}}
```

ReasLab ACP Profile 1 允许：

- `end_turn`；
- `max_tokens`；
- `max_turn_requests`；
- `refusal`；
- `cancelled`。

输入/协议错误使用 JSON-RPC error；内部失败使用安全的 JSON-RPC error，并可在失败前发送不含敏感信息的用户可见文本。不得使用未冻结的 `stopReason` 值。

## 8. Cancel

Agent 必须同时接受：

```json
{"jsonrpc":"2.0","id":6,"method":"session/cancel","params":{"sessionId":"8cf941a4-6b50-4fdb-a1ab-44ec6656a405"}}
```

和：

```json
{"jsonrpc":"2.0","method":"session/cancel","params":{"sessionId":"8cf941a4-6b50-4fdb-a1ab-44ec6656a405"}}
```

要求：

- 带 id 的 request 返回空 result；notification 不返回；
- 取消必须定位到 session 当前活动轮次，不能取消其他 session；
- 停止模型流、子进程、网络调用和可停止的外部作业；
- 不可撤销作业必须在产品文档中说明费用、完成后处理和结果可见性；
- 被取消的 prompt 最终返回 `stopReason: "cancelled"`，或在连接级终止时留下可归因证据；
- 已产生的部分产物必须标记 incomplete/partial，不能冒充完整结果；
- `acp-profile.yaml` 必须声明 cancel P95 目标和最大强制终止时间。

## 9. Provider 与 `_meta`

ReasLab 可能在 `session/prompt.params._meta` 中携带：

- 产品选择：`agentID`；
- 模型选择：`modelId`、`model`、`baseUrl`、`reasoningEffort`；
- 临时凭据：`apiKey`；
- 可选请求设置：`parameters`、web search 开关或后续扩展。

外部 Agent 必须选择一种 Provider 模式：

### 9.1 `reaslab-injected`

适合希望使用 ReasLab 用户模型的 Agent：

- Agent 从当前 prompt 的 `_meta` 读取已批准字段；
- `apiKey` 只保存在当前进程内存的最小生命周期；
- 不写入历史、日志、trace、错误、缓存、checkpoint、产物或子进程命令行；
- 不把完整 `_meta` 传给不可信工具、MCP 或外部服务；
- 缺少所需字段时返回稳定错误，不能回退到源码内隐藏凭据；
- 未冻结的 `parameters` 必须忽略，不能猜测映射。

### 9.2 `agent-managed`

适合 Agent 自己管理模型的情况：

- Agent 必须忽略 ReasLab 模型字段和未知 `_meta`；
- ReasLab 内部注册应抑制不必要的 Provider 凭据转发；
- 外部团队必须声明自己的 credential owner、注入、轮换、隔离和停服方案；
- 每个用户/租户的凭据不得在 Agent 全局状态中串用。

v0.1 不接受未定义的 hybrid 模式。需要混合路由时必须扩展 `acp-profile.yaml` 并增加专项安全和模型路由验收。

## 10. Client 能力与工具权限

基础 initialize 中 `fs.readTextFile=false`、`fs.writeTextFile=false`、`terminal=false`，因此 Agent：

- 不能依赖调用 ACP client 的 fs/terminal 方法；
- 应通过容器内挂载的 workspace 和自己获批的工具工作；
- 不能把 ReasLab 前端当作通用 shell 或权限代理；
- 如需 permission request、MCP server 或其他 client method，必须在项目合同中单独冻结并验证 fallback。

工具事件只是可观察性，不自动授予工具权限。允许的文件、网络、进程和 Secret 范围由容器/平台策略决定。

## 11. 日志、错误和安全

### 11.1 日志

建议公共字段：

- `timestamp`、`level`；
- `agentId`、`agentVersion`；
- `sessionId`、`requestId`、`toolCallId`；
- `event`、`durationMs`、`terminalStatus`；
- 安全错误码和不含用户内容的诊断摘要。

禁止记录：

- 完整 prompt、文件内容或用户数据，除非项目数据政策明确批准；
- `apiKey`、Authorization、Cookie、refresh token 或完整 `_meta`；
- Provider 原始请求/响应 body；
- 未脱敏 subprocess stdout/stderr；
- 能跨用户关联个人身份的非必要标识。

### 11.2 进程失败

- ACP 进程非零退出、stdout 非 JSON、重复 response id 或 EOF 前未完成 request 都是连接级失败；
- stderr 文本不能代替 JSON-RPC error；
- 错误 message 必须稳定、可脱敏、可由外部团队复现；
- Agent 进程退出后，ReasLab 可以重启进程，但不得假定未提交的内存状态仍存在；
- 重试必须声明幂等语义，不能让模型调用、付费作业或文件修改被静默重复执行。

## 12. 长任务与恢复

在 ReasLab ACP Profile 1 的 BASELINE 中，长任务仍属于一个打开的 `session/prompt`：Agent 可以持续发送 progress/tool/text update，最终返回 prompt response。

以下能力在 v0.1 属于 `RESERVED`：

- 独立 taskId/attemptId；
- prompt 提前返回 accepted 后后台继续；
- 事件 sequence/cursor replay；
- 断线后无损续流；
- 跨 Agent 进程恢复未完成任务。

外部 Agent 不得自行发明这些字段并要求 ReasLab 理解。确有需求时，双方必须冻结单独的 ReasLab ACP extension version、状态机、幂等、事件补发、取消、费用和回滚验收。

## 13. 外部交付目录

路线 B 的 `source/` 必须至少包含：

```text
source/
  agent-card.yaml
  acp-profile.yaml
  Dockerfile
  <source code>
  <dependency manifests and lockfiles>
  protocol-examples/
  tests/
  fixtures/
  docs/
```

- `agent-card.yaml`：使用 [`templates/acp/agent-card.template.yaml`](templates/acp/agent-card.template.yaml)；
- `acp-profile.yaml`：使用 [`templates/acp/acp-profile.template.yaml`](templates/acp/acp-profile.template.yaml)；
- `protocol-examples/`：按 [`templates/acp/protocol-examples/README.md`](templates/acp/protocol-examples/README.md) 提交；
- Dockerfile、build/test 命令和参考镜像必须对应同一精确 source revision；
- ReasLab 默认从源码自行构建，外部参考镜像只用于差异和行为对照。

## 14. Conformance 最低测试矩阵

| Case ID | 场景 | 必须断言 |
| --- | --- | --- |
| ACP-STDIO-001 | 启动/退出 | stdout 仅 JSONL；stderr 不含 secret；SIGTERM/EOF 清理 |
| ACP-INIT-001 | protocolVersion 1 | 精确响应版本和真实 capabilities |
| ACP-AUTH-001 | 无独立认证 | 空 authMethods；llm-gateway 兼容调用返回空结果 |
| ACP-NEW-001 | 新 session | 唯一 ID；空 cwd 安全解析；无跨 session 状态 |
| ACP-PROMPT-001 | 文本成功 | 有序 chunks；一个终态；stopReason=end_turn |
| ACP-PROMPT-002 | refusal | 用户可理解输出；stopReason=refusal |
| ACP-ERROR-001 | 非法 params | -32602；进程继续服务其他 session |
| ACP-ERROR-002 | 内部失败 | 安全 error；无卡住 request；无 secret |
| ACP-CANCEL-001 | request cancel | 空 result；prompt cancelled；子进程收敛 |
| ACP-CANCEL-002 | notification cancel | 无 response；prompt cancelled |
| ACP-LOAD-001 | 恢复 session | 下一轮上下文符合声明；不存在时稳定失败 |
| ACP-ISO-001 | 两用户/项目/session | history/files/cache/logs/credentials 不串用 |
| ACP-TOOL-001 | 工具成功/失败 | toolCallId、状态、错误和产物一致 |
| ACP-PROVIDER-001 | Provider 模式 | 凭据只到批准边界；未知 meta 安全忽略 |
| ACP-RESTART-001 | 进程重启 | 恢复/失败语义明确；无假成功 |
| ACP-ROLLBACK-001 | 镜像回滚 | 精确 digest；新旧 session/产物处理符合合同 |

每个测试必须保存输入、预期、实际、Agent source revision、image digest、profile digest、时间、环境和脱敏日志。

## 15. 完成定义

路线 B 只有在以下条件同时满足时才算完成：

1. 完整可维护源码和 clean-room build 通过；
2. `agent-card.yaml`、`acp-profile.yaml` 与实际行为一致；
3. 全部 BASELINE methods 和 conformance cases 通过；
4. ReasLab 已注册精确 image digest、workdir 和 command；
5. 实际 UI/BE/container/Agent E2E 通过；
6. 多用户/项目/session 隔离、Secret、取消、恢复和回滚通过；
7. external source → internal registration/adapter → image/profile → runtime evidence 来源链完整；
8. 外部团队没有获得 ReasLab、RA 或 IIPE 内部源码和生产权限。

