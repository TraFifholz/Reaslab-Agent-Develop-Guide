[手册首页](README.md) › 第 6 章 独立运行时 ACP 协议参考

# 第 6 章 独立运行时 ACP 协议参考

> **本章定位**：路线 B（独立运行时的智能体）的容器与通信协议参考手册。  
> **协议版本**：`ReasLab ACP Profile 1`（JSON-RPC 2.0 + stdio JSONL + `protocolVersion = 1`）。

---

## 6.1 运行形态与容器规则

ReasLab 后端按 `(project, user, agent)` 启动或复用常驻 Linux 容器，挂载项目工作区目录，并通过 `docker exec -i` 在容器内拉起你的 Agent 进程：

```text
ReasLab 后端 ──(docker exec -i)──▶ 容器内 Agent 进程
               stdin  → 每行一条 JSON-RPC 2.0 请求
               stdout ← 每行一条 JSON-RPC 2.0 响应/通知
               stderr ← 日志输出（独立收集）
```

### 容器与进程要求

| 项目 | 要求 |
| --- | --- |
| **系统架构与用户** | 支持 `linux/amd64`，能以非 root 用户（默认 `1000:1000` 或平台分配的非 root UID/GID）运行并读写工作区 |
| **启动方式** | 在 `acp-profile.yaml` 声明 `runtime.workdir` 和 `runtime.command`；容器默认保持常驻（如 `sleep infinity`），单次 ACP 进程退出不影响容器存活 |
| **工作区路径** | 不硬编码固定目录；优先使用 `session/new` 传入的 `cwd`，若为空则使用环境变量 `PROJECT_WORKSPACE` 或当前工作目录 |
| **stdio 规范** | `stdout` **仅输出**每行一条合法 UTF-8 JSON-RPC 2.0 消息（不含 banner、调试打印、多行缩进或 ANSI 字符）；所有日志统一写 `stderr` |
| **进程退出** | 无 TTY、无 GUI；收到 `SIGTERM` 或 `stdin` EOF 时清理子进程并退出 |

---

## 6.2 必需实现的 7 个协议方法（BASELINE）

| 方向 | 方法 | 行为说明 |
| --- | --- | --- |
| 平台 → Agent | `initialize` | 协商 `protocolVersion: 1` 并返回真实支持的 `agentCapabilities` |
| 平台 → Agent | `authenticate` | 无需独立登录时，对平台发送的 `{"methodId":"llm-gateway"}` 返回 `{}` |
| 平台 → Agent | `session/new` | 新建独立会话，返回唯一 `sessionId`；处理 `cwd` 与 `mcpServers` |
| 平台 → Agent | `session/load` | 按 `sessionId` 恢复已有会话上下文；无法恢复时返回 JSON-RPC error，不静默新建空会话 |
| 平台 → Agent | `session/prompt` | 接收 `prompt`（`ContentBlock[]`）与 `_meta`，流式发 `session/update`，结束后返回唯一 `stopReason` |
| 平台 → Agent | `session/cancel` | **同时支持**带 `id` 的 request（返回 `{}`）和无 `id` 的 notification（无响应）；中止目标会话当前轮次及子进程 |
| Agent → 平台 | `session/update` | 向平台推送增量输出、思考摘要、工具状态或阶段计划 |

> 基础 `initialize` 中平台发送的 `clientCapabilities.fs` 和 `terminal` 为 `false`，Agent 应直接读写容器挂载的工作区并执行容器内命令。

---

## 6.3 消息格式示例

### 握手与认证

```json
// 平台 → Agent
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":1,"clientCapabilities":{"fs":{"readTextFile":false,"writeTextFile":false},"terminal":false}}}
// Agent → 平台
{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":1,"agentCapabilities":{"loadSession":true,"promptCapabilities":{"text":true,"resourceLink":true,"embeddedContext":true,"image":false,"audio":false}}}}

// 平台 → Agent
{"jsonrpc":"2.0","id":2,"method":"authenticate","params":{"methodId":"llm-gateway"}}
// Agent → 平台
{"jsonrpc":"2.0","id":2,"result":{}}
```

### 会话创建与恢复

```json
// 新建会话
{"jsonrpc":"2.0","id":3,"method":"session/new","params":{"cwd":"/workspace/proj-1","mcpServers":[]}}
{"jsonrpc":"2.0","id":3,"result":{"sessionId":"8cf941a4-6b50-4fdb-a1ab-44ec6656a405"}}

// 恢复会话
{"jsonrpc":"2.0","id":4,"method":"session/load","params":{"sessionId":"8cf941a4-6b50-4fdb-a1ab-44ec6656a405","cwd":"/workspace/proj-1","mcpServers":[]}}
{"jsonrpc":"2.0","id":4,"result":{}}
```

### 对话执行、流式输出与终态

```json
// 平台 → Agent
{"jsonrpc":"2.0","id":5,"method":"session/prompt","params":{"sessionId":"8cf941a4-6b50-4fdb-a1ab-44ec6656a405","prompt":[{"type":"text","text":"请检查该命题在小规模算例上是否存在反例。"}],"_meta":{"agentID":"example-agent","modelId":"auto"}}}

// Agent → 平台（按序推送）
{"jsonrpc":"2.0","method":"session/update","params":{"sessionId":"8cf941a4-6b50-4fdb-a1ab-44ec6656a405","update":{"sessionUpdate":"agent_message_chunk","content":{"type":"text","text":"正在生成小规模测试样本..."}}}}

// Agent → 平台（最后返回唯一终态）
{"jsonrpc":"2.0","id":5,"result":{"stopReason":"end_turn"}}
```

**常用 `sessionUpdate` 类型**：
- `agent_message_chunk`（必需）：面向用户的正文与最终结论。
- `agent_thought_chunk`（可选）：精简推理过程摘要。
- `tool_call` / `tool_call_update`（可选）：带稳定 `toolCallId`、标题、类型与状态（`in_progress` / `completed` / `failed`）。
- `plan`（可选）：完整阶段进度快照。

**允许的 `stopReason` 值**：`end_turn`、`max_tokens`、`max_turn_requests`、`refusal`、`cancelled`。

---

## 6.4 模型参数注入（`_meta`）

每次 `session/prompt` 的 `params._meta` 可能包含平台传入的模型信息（`agentID`、`modelId`、`model`、`baseUrl`、`apiKey`、`reasoningEffort` 及其他扩展字段）。在 `acp-profile.yaml` 中二选一：

- **`reaslab-injected`（推荐）**：直接消费本轮 `_meta` 提供的 `baseUrl`、`model`、`apiKey`，并安全忽略未识别的扩展字段。凭据仅保存在当前进程内存，不写日志或文件。
- **`agent-managed`**：由 Agent 自行管理专用模型或本地权重，忽略平台传入的模型字段。

---

## 6.5 结构化错误码（`agentError` v1，推荐）

若希望前端在出错时弹出明确的操作按钮（如“重试”、“切换模型”、“压缩会话”），可在错误 `session/update` 的 `params._meta.agentError` 或 JSON-RPC `error.data.agentError` 中附带受控错误对象：

```json
{
  "version": 1,
  "code": "provider_rate_limited",
  "retryable": true,
  "phase": "runtime",
  "httpStatus": 429,
  "retryAfterSeconds": 30
}
```

### 标准错误码列表（v1）

| `code` | 默认 `retryable` | 适用场景 |
| --- | :---: | --- |
| `ai_quota_exceeded` | `false` | 平台额度耗尽（HTTP 402；兼容 JSON-RPC `-32010`） |
| `provider_auth_failed` | `false` | HTTP 401/403，凭据无效或无权限 |
| `context_length_exceeded` | `false` | 上下文长度超限 |
| `provider_rate_limited` | `true` | HTTP 429 限流（可选带 `retryAfterSeconds`） |
| `provider_unavailable` | `true` | HTTP 5xx、上游过载或网络超时 |
| `model_unavailable` | `false` | 模型不存在、已下线或不支持所需能力 |
| `invalid_request` | `false` | 输入非法、附件超限或策略拒答 |
| `session_state_corrupted` | `false` | 会话持久化状态损坏或无法恢复 |
| `agent_process_stopped` | `true` | 容器或进程异常退出、OOM |
| `tool_execution_failed` | `false` | 领域工具、求解器或 MCP 执行失败 |
| `internal_error` | `false` | 其他未归类内部错误 |

> 平台后端会校验白名单并自动分配 `errorId` 关联服务端日志；用户主动取消请走 `stopReason: "cancelled"`。

---

## 6.6 Python 最小可运行骨架与本地冒烟

```python
#!/usr/bin/env python3
import json
import os
import sys
import uuid

# 将普通 print 重定向到 stderr，保护 stdout 协议流
_ACP_STDOUT = sys.stdout
sys.stdout = sys.stderr

SESSIONS = {}


def send_rpc(payload: dict) -> None:
    _ACP_STDOUT.write(json.dumps(payload, ensure_ascii=False) + "\n")
    _ACP_STDOUT.flush()


def send_text(session_id: str, text: str) -> None:
    send_rpc({
        "jsonrpc": "2.0",
        "method": "session/update",
        "params": {
            "sessionId": session_id,
            "update": {
                "sessionUpdate": "agent_message_chunk",
                "content": {"type": "text", "text": text},
            },
        },
    })


def handle(msg: dict) -> None:
    req_id = msg.get("id")
    method = msg.get("method")
    params = msg.get("params") or {}

    if method == "initialize":
        send_rpc({
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": 1,
                "agentCapabilities": {
                    "loadSession": True,
                    "promptCapabilities": {
                        "text": True,
                        "resourceLink": True,
                        "embeddedContext": False,
                        "image": False,
                        "audio": False,
                    },
                },
            },
        })
    elif method == "authenticate":
        send_rpc({"jsonrpc": "2.0", "id": req_id, "result": {}})
    elif method == "session/new":
        sid = str(uuid.uuid4())
        cwd = params.get("cwd") or os.environ.get("PROJECT_WORKSPACE") or os.getcwd()
        SESSIONS[sid] = {"cwd": cwd, "history": []}
        send_rpc({"jsonrpc": "2.0", "id": req_id, "result": {"sessionId": sid}})
    elif method == "session/load":
        sid = params.get("sessionId")
        if sid not in SESSIONS:
            send_rpc({
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {
                    "code": -32001,
                    "message": "session not found",
                    "data": {"agentError": {"version": 1, "code": "session_state_corrupted", "retryable": False}},
                },
            })
            return
        send_rpc({"jsonrpc": "2.0", "id": req_id, "result": {}})
    elif method == "session/prompt":
        sid = params.get("sessionId")
        blocks = params.get("prompt") or []
        prompt_text = "\n".join(b.get("text", "") for b in blocks if b.get("type") == "text")
        # 替换为真实的领域 Agent 逻辑
        send_text(sid, f"已接收任务（工作区：{SESSIONS[sid]['cwd']}）：{prompt_text}")
        send_rpc({"jsonrpc": "2.0", "id": req_id, "result": {"stopReason": "end_turn"}})
    elif method == "session/cancel":
        if req_id is not None:
            send_rpc({"jsonrpc": "2.0", "id": req_id, "result": {}})
    elif req_id is not None:
        send_rpc({"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"unknown method: {method}"}})


if __name__ == "__main__":
    for raw in sys.stdin:
        raw = raw.strip()
        if raw:
            handle(json.loads(raw))
```

### 本地容器冒烟命令

```bash
docker run --rm -d --name my-agent-smoke \
  -v "$PWD/examples/smoke:/workspace" \
  -e PROJECT_WORKSPACE=/workspace \
  my-agent:dev sleep infinity

docker exec -i my-agent-smoke /app/bin/my-agent acp <<'EOF'
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":1,"clientCapabilities":{"fs":{"readTextFile":false,"writeTextFile":false},"terminal":false}}}
{"jsonrpc":"2.0","id":2,"method":"authenticate","params":{"methodId":"llm-gateway"}}
{"jsonrpc":"2.0","id":3,"method":"session/new","params":{"cwd":"/workspace","mcpServers":[]}}
EOF

docker inspect --format '{{.State.Running}}' my-agent-smoke   # 应仍为 true
docker stop my-agent-smoke
```

### 核心协议自测项

提交前请确认以下 8 项协议行为通过（样例记录可放 `protocol-examples/`，格式见 [templates/acp/protocol-examples/README.md](templates/acp/protocol-examples/README.md)）：
1. `stdout` 仅含合法 JSONL；`SIGTERM`/EOF 时子进程正常回收；
2. `initialize` 返回 `protocolVersion: 1`；`authenticate(llm-gateway)` 返回 `{}`；
3. 空 `cwd` 正确回退；`session/load` 真实恢复上下文或对未知 ID 明确报错；
4. 正常问答与拒答按序输出 `agent_message_chunk` 并返回唯一 `stopReason`；
5. 非法参数返回 `-32602`；单次错误不影响同进程其他会话；
6. request 和 notification 两种 `session/cancel` 均能停止任务并返回 `cancelled`；
7. 两个并发 `sessionId` 的历史、临时文件和凭据互不串用；
8. 安全忽略未知 `_meta` 字段，`stderr` 日志不打印 `apiKey`。

---

## 相关主题

- [附录 B：ACP 交付模板](templates/acp/) —— `agent-card.template.yaml`、`acp-profile.template.yaml` 与样例目录说明
- [第 4 章 测试、联合复测与上线](04-testing-and-release.md) —— 打包提交与联合复测流程

---

**导航**：[← 第 5 章 能力包文件格式参考](05-package-reference.md) | [手册首页](README.md) | [下一章：第 7 章 源码、署名与安全约定 →](07-source-and-compliance.md)
