# 规范 A：基于 Codex 的 Agent 通过 RA 接入 ReasLab

版本：v0.1（评审稿）  
接入路线 ID：`codex-via-reaslab-agent-v1`

## 1. 范围与结论

本路线面向以 Codex 项目配置、instructions、skills、MCP、脚本和工具构成主要能力的产品 Agent。本文统一使用外部产品名 `reaslab-agent`；为便于理解，正文中的“RA 适配”均指 ReasLab 内部基于 `reaslab-agent` 完成的适配工作。

外部团队不需要也不能获取 RA 或 ReasLab 源码。外部团队提交一个在本地 Codex 中可验证的产品包；ReasLab 团队负责把该产品包映射到 RA，构建独立产品镜像，并通过 ReasLab ACP 接入平台。

推荐架构是“一个产品内核、两个宿主装配”：

```text
                         ┌─ 本地 Codex：AGENTS.md + .agents/skills + MCP/config
产品语义、skills、工具 ──┤
                         └─ ReasLab：内部 RA adapter + product image + ACP
```

两个宿主共享产品目标、instructions、skills、工具 schema、测试数据和验收案例；会话、权限、工具实现、模型选择和 UI 行为由各自宿主负责。

## 2. “可兼容”的精确定义

### 2.1 可以直接共享

| 内容 | 本地 Codex | ReasLab/RA | 要求 |
| --- | --- | --- | --- |
| 产品目标和边界 | `AGENTS.md` | 由内部 adapter 注入 | 必须使用宿主中立的措辞 |
| 工作流 | `.agents/skills/*/SKILL.md` | 作为产品 skills 打包 | skill 不得依赖个人路径或本地 secret |
| 脚本、模板、参考资料 | skill 的 `scripts/`、`assets/`、`references/` | 原样或经审查打包 | 输入/输出、依赖和许可证固定 |
| 工具输入输出 schema | MCP/tool 定义 | 映射为 RA 可调用工具 | schema、错误和幂等语义一致 |
| 评测集与性质断言 | 本地 Codex 运行 | ReasLab E2E 运行 | 比较产品结果，不比较逐 token 文本 |

### 2.2 必须经过映射

| 内容 | 差异 | 外部团队需要提供 |
| --- | --- | --- |
| MCP | 本地 Codex 读取 `.codex/config.toml`；ReasLab 由平台/镜像受控配置 | server 描述、transport、启动命令/URL、schema、健康检查、Secret 名称和 mock |
| 自定义工具 | 本地可能直接执行脚本；RA 需要受控工具注册和权限 | 工具 ID、JSON Schema、允许角色、超时、取消、幂等、网络和文件范围 |
| 子 Agent/角色 | 本地 Codex 的 subagent 配置与 RA 的原生角色生命周期不同 | `agent.yaml` roles、每个角色 instructions、skills、模型能力和文件权限 |
| 模型 | 本地由 Codex 用户配置；ReasLab 由用户/平台选择并在运行时解析 | 能力要求和 fallback；不得固定 API key 或假定某个用户模型一定存在 |
| Sandbox/审批 | 本地由 Codex 客户端和用户设置控制；ReasLab 由容器和平台策略控制 | 最小读写目录、网络域、命令和危险操作清单 |
| 续跑/收尾 | 本地交互可由用户继续；ReasLab 必须有可观察终态 | 完成、等待用户、内部继续、失败和取消的判定规则 |

### 2.3 不保证相同

以下行为不能作为“双兼容”的等价性要求：

- 对话/session ID、历史压缩和恢复实现；
- 可用模型、reasoning 参数、prompt cache 和 Provider 行为；
- 浏览器、联网搜索、桌面交互、审批弹窗和人工问答工具；
- 工具事件的显示方式、并发调度顺序和逐 token 输出；
- 本地用户的全局 `~/.codex` 配置、已安装个人 skill 或登录态。

外部团队必须在 clean-room 测试中证明产品不依赖这些隐式本地状态。

## 3. 外部交付目录

路线 A 的 `source/` 必须至少包含：

```text
source/
  AGENTS.md
  agent.yaml
  compatibility-map.yaml
  .agents/
    skills/
      <skill-id>/
        SKILL.md
        scripts/             # 可选
        references/          # 可选
        assets/              # 可选
        agents/openai.yaml   # 可选，仅用于本地 Codex 展示/依赖声明
  .codex/
    config.toml.example      # 使用 MCP 时必需；不得含 secret 值
  scripts/                   # 非 skill 专属脚本，可选
  services/                  # 自建 MCP/HTTP/sidecar 服务源码，可选
  tests/
  evals/
  fixtures/
  docs/
```

外层还必须包含共同规范要求的 `delivery.yaml`、lockfiles、SBOM、许可证、运维和升级材料。

## 4. 文件合同

### 4.1 `AGENTS.md`

`AGENTS.md` 必须描述：

- Agent 的目标、适用范围和明确 non-goals；
- 输入、产物和完成标准；
- 何时调用哪些 skills/tools；
- 需要修改文件时的边界和验证命令；
- 失败、拒绝、等待用户和部分完成的语义；
- 安全、隐私、引用、署名或专业免责声明；
- 本地 Codex 验证入口。

必须避免：

- 引用个人目录、个人 Codex Home、个人安装的 skill 或未交付 MCP；
- 要求读取 RA/ReasLab 内部文件；
- 把“本地可弹窗询问用户”作为唯一可继续路径；
- 把某个模型名称、reasoning level、联网能力或完全开放 sandbox 当成无条件事实；
- 在 instructions 中放置 token、账号、生产 URL 或客户数据。

Codex 会按目录层级组合 `AGENTS.md`。外部团队必须说明哪些规则是仓库级，哪些规则只适用于子目录，并避免相互冲突。公开机制参考 [OpenAI 的 AGENTS.md 文档](https://developers.openai.com/codex/guides/agents-md)。

### 4.2 `.agents/skills/`

每个 skill 是独立目录，`SKILL.md` 必须包含 `name` 和 `description`，并完整交付它引用的 scripts、references 和 assets。

每个 skill 必须满足：

- 只负责一个清晰工作；
- description 能准确触发，也明确不适用场景；
- 所有相对路径以 skill 目录或明确的项目根为基准；
- 脚本可在声明的 Linux 容器环境运行；
- 外部依赖有 lock、摘要、许可证和不可用语义；
- 输出文件位置、MIME、最大体积和覆盖规则明确；
- 不把交互式 GUI、个人登录态或无限网络访问当作必需条件；
- 有至少一个成功、一个失败/边界和一个安全测试。

仓库级 skill 路径和格式参考 [OpenAI 的 skills 文档](https://developers.openai.com/codex/skills)。

### 4.3 `.codex/config.toml.example`

只有在产品使用 MCP 或需要公开的项目级 Codex 设置时才提交。该文件：

- 必须是示例文件，不得放真实 token；
- 必须列出每个 MCP server 的 transport、command/URL、args、cwd 和所需环境变量名；
- 必须在 `docs/configuration.md` 解释本地启动、健康检查和最小权限；
- 远程 MCP 必须说明认证方式、允许域名、数据边界和停服行为；
- 本地 MCP server 的源码、lockfile 和测试必须随包交付，除非它是经批准的第三方依赖。

本地 Codex 支持 STDIO 和 Streamable HTTP MCP；项目级配置的公开机制参考 [OpenAI 的 MCP 文档](https://developers.openai.com/codex/mcp)。ReasLab 不承诺原样加载此文件，它是本地 Codex 配置和 RA 映射输入。

### 4.4 `agent.yaml`

`agent.yaml` 是产品的公开声明，使用 [`templates/codex-via-reaslab-agent/agent.template.yaml`](templates/codex-via-reaslab-agent/agent.template.yaml)。它只包含可公开、可被当前产品真实消费的信息：

- 稳定 Agent ID、名称和描述；
- 用户可见或模型绑定所需的角色；
- 可公开的 slash commands；
- 可由 ReasLab 设置页保存的非敏感配置 schema。

规则：

- ID/key 使用 lowercase kebab-case；
- role ID 必须等于产品运行时语义中的角色 ID；
- 只声明当前版本实际支持的能力；
- config 不得包含或引用 secret；
- manifest 不公开内部 prompt、私有 skill 或完整编排，但这些内容仍必须在源码交付中存在；
- manifest 不是 Docker/部署描述，也不替代源码、测试或验收。

### 4.5 `compatibility-map.yaml`

使用 [`templates/codex-via-reaslab-agent/compatibility-map.template.yaml`](templates/codex-via-reaslab-agent/compatibility-map.template.yaml)。每个产品对象必须有一条映射：

- instructions；
- skills；
- MCP servers；
- tools；
- roles/subagents；
- settings；
- artifacts；
- session/resume/cancel behavior。

每条映射必须标明：

- `portable`：原样共享；
- `mapped`：ReasLab 需要内部 RA 适配；
- `local_only`：只在本地 Codex 存在，ReasLab 明确降级；
- `reaslab_only`：由 ReasLab/RA 提供，本地 Codex 不承诺；
- owner、测试和已知差异。

未知项不能留空。无法映射的 P0 产品能力会阻止本路线接入，应改走 ACP 路线或调整产品边界。

## 5. 工具和服务设计

### 5.1 首选顺序

为同时兼容本地 Codex 和 ReasLab，工具应按以下顺序设计：

1. 纯文件/脚本能力：随 skill 交付确定性脚本；
2. 可复用外部能力：提供标准 MCP server；
3. 必须深度接入 RA 事件或角色的能力：提供 typed tool contract，由 ReasLab 编写内部 adapter；
4. 外部 SaaS：仅在数据、安全、SLA、mock 和退出方案通过时使用。

### 5.2 每个工具的必交描述

- 稳定 tool ID 和版本；
- JSON 输入/输出 schema；
- 是否只读、是否修改文件、允许的路径和网络域；
- timeout、重试、幂等 key 和重复调用后果；
- 取消时是立即停止、尽力停止还是不可撤销；
- stdout/stderr、日志、错误码和脱敏规则；
- 产物类型、路径、MIME、hash 和部分结果语义；
- 哪些角色可调用；
- mock、fixtures、negative tests 和资源上限。

### 5.3 Headless 要求

ReasLab 中的 Agent 运行在无交互容器里。所有必需流程必须可以：

- 不打开桌面窗口或浏览器登录页；
- 不等待终端按键、TTY 或人工输入；
- 不写协议以外内容到 ACP stdout；
- 在取消或进程终止时清理子进程；
- 通过文件、结构化事件或明确错误交付结果。

需要用户决策时，必须返回“等待用户”的业务结果和清晰问题，由 ReasLab UI 发起下一轮；不能在 Agent 进程内部阻塞等待本地弹窗。

## 6. 模型、凭据和设置

- 本地 Codex 的模型和登录态不随 source handover 交付；
- ReasLab 的模型、Provider 和凭据由平台解析；外部包只声明能力要求和 fallback；
- 外部代码不得读取、复制或持久化 Codex `auth.json`、用户 Home 下的 token 或 ReasLab 平台密钥；
- role 模型绑定是提示/能力约束，不保证用户一定配置了该模型；
- 对缺失视觉、reasoning、长上下文等能力，必须声明 `warn`、`fallback` 或 `reject` 的可测试语义；
- 模型输出的非确定性不得用逐字文本作为唯一验收标准，应使用 schema、性质、范围、不变量和人工专业复核。

## 7. ReasLab 内部适配责任

收到合规交付包后，ReasLab 负责：

- 将产品 instructions、skills、roles、tools 和策略映射到 RA 的公开接入面；
- 校验并打包 `agent.yaml`，记录 manifest digest；
- 将本地 MCP/服务转换为受控的容器或平台配置；
- 从 ReasLab 会话元数据解析模型，保证 secret 只在需要的运行边界短暂存在；
- 建立 session、cancel、事件、产物和错误映射；
- 构建、签名、注册并部署产品镜像；
- 保存 external source → internal adapter → image → manifest → runtime evidence 的来源链；
- 对 RA/IIPE/部署缺陷独立修复，不要求外部团队阅读内部源码。

如果适配过程中发现产品核心其实依赖自有 Agent loop、私有 session runtime 或无法映射的调度语义，必须停止“强行套 RA”，重新评估 ACP 路线。

## 8. 外部团队验收

### 8.1 本地 Codex Gate

必须从没有个人 Codex 配置的 clean-room 环境验证：

- Codex 能发现仓库 `AGENTS.md` 和所有声明的 `.agents/skills`；
- 所有相对路径、脚本和引用有效；
- 不依赖未交付 user/admin skills、MCP、环境变量或文件；
- 每个核心工作流至少通过一个代表性任务；
- 至少覆盖一次拒绝/输入不足、一次工具失败、一次取消或中止；
- 生成产物的位置、格式和完整性符合文档；
- 测试报告记录 Codex 版本、source revision、配置摘要和时间。

### 8.2 映射 Gate

`compatibility-map.yaml` 中每一项都必须有 ReasLab reviewer 结论：

- `portable` 已验证原样可用；
- `mapped` 已有 adapter owner、实现和测试；
- `local_only` 已有用户可见降级说明；
- `reaslab_only` 不影响本地 Codex 的核心承诺；
- 没有未解释的能力漂移、隐式 prompt 或 secret 来源。

### 8.3 ReasLab E2E Gate

至少验证：

- initialize/new/prompt/cancel/load 基础链路；
- 文本、thought、tool、plan/产物等已声明事件的展示或安全降级；
- 两用户、两项目、两个并发 session 的文件、历史、缓存和日志隔离；
- 主模型和至少一个角色 fallback；
- tool timeout、失败、取消和部分产物；
- Agent 进程重启、旧会话恢复策略和精确回滚；
- ReasLab 日志、历史和产物中没有 API key 或完整 Provider 配置；
- 代表性产品评测在已声明容差内通过。

## 9. 完成定义

路线 A 只有在以下条件同时满足时才算完成：

1. 外部 source release 达到至少“可修改业务编排、tools、prompts 和后处理”的维护级别；
2. 本地 Codex clean-room Gate 通过；
3. `agent.yaml`、`compatibility-map.yaml` 和实际源码一致；
4. ReasLab 内部 RA adapter 和产品镜像已锁定精确 revision/digest；
5. ReasLab E2E、隔离、安全和回滚通过；
6. 文档明确列出本地 Codex 与 ReasLab/RA 的剩余差异；
7. 外部团队没有获得 ReasLab、RA 或 IIPE 内部源码和生产权限。
