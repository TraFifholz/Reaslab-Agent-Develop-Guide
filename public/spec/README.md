# ReasLab 外部 Agent 接入规范

版本：v0.1（评审稿）  
实现基线：2026-08-26  
读者：希望把自有 Agent 接入 ReasLab 的外部开发团队，以及 ReasLab 接入、平台、安全和验收负责人

## 1. 目标

本规范提供两条互斥的标准接入路线：

| 路线 | 适用对象 | 外部团队对接面 | ReasLab 内部工作 |
| --- | --- | --- | --- |
| A. Codex Agent → reaslab-agent → ReasLab | 已经以 Codex 项目说明、skills、MCP、脚本或工具为主要实现形态的 Agent | 提交“Codex 可运行的产品包”和 reaslab-agent 映射说明，不实现 ReasLab ACP | ReasLab 编写并维护 reaslab-agent 适配层、构建产品镜像、接入 ReasLab |
| B. 任意 Agent → ReasLab ACP | 有独立运行时、会话循环或非 Codex 技术栈的 Agent | 实现本规范定义的 ReasLab ACP Profile 1 和容器运行契约 | ReasLab 注册镜像、启动命令和产品信息，不把该 Agent 放入 RA |

两条路线最终都进入 ReasLab，但不能混为一层：

```text
路线 A：外部产品包 → ReasLab 内部 reaslab-agent 适配/镜像 → ACP → ReasLab
路线 B：外部 ACP Agent 镜像 ----------------------→ ACP → ReasLab
```

### 1.1 如何选择

选择路线 A，需要同时满足：

- 从干净仓库启动本地 Codex 后，`AGENTS.md` 和仓库内 skills 能表达主要工作流；
- 主要能力由 instructions、skills、MCP、脚本、数据或少量服务组成；
- 外部团队接受本地 Codex 与 ReasLab/RA 的会话、权限、工具和模型行为不会完全一致；
- 外部团队愿意提交完整、可维护的产品 Agent 源码。

以下情况选择路线 B：

- Agent 有自己的规划循环、会话存储、任务状态机或模型编排，不希望由 RA 承担；
- Agent 不是 Codex 项目形态；
- 需要独立控制运行时，但可以遵守 ReasLab ACP、容器、安全和验收契约。

“使用 OpenAI/Codex 模型或 API”本身不构成路线 A。判断依据是 Agent 的运行和交付形态，而不是模型名称。

## 2. 共同政策

### 2.1 单向源码交付

标准接入采用单向源码交付：

- 外部团队向 ReasLab 提交产品 Agent 的完整可维护源码、构建材料、测试和文档；
- ReasLab 不向外部团队提供 ReasLab、RA、IIPE 的源码、内部仓库、生产配置、密钥或与本接入无关的实现证据；
- ReasLab 只对外提供版本化规范、模板、公开 schema/types、mock、合规测试和验收沙箱；
- 黑盒镜像或外部托管服务不是标准路线，必须经过产品、安全、法务和长期维护负责人书面特批。

“完整可维护源码”是指 ReasLab 能够在不访问外部团队个人电脑、私有运行环境或口头知识的情况下，独立完成：

```text
clean checkout → build → test → package → run → diagnose → patch → upgrade/rollback
```

源码交付不自动转让知识产权。所有权、审查权、内部保存权、修改权、部署权、长期维护权、再分发权和品牌使用权必须在合同中分别约定。

### 2.2 共同禁止项

交付包不得包含：

- API key、token、password、Authorization header、生产 Cookie 或许可证密钥；
- 未脱敏的用户、客户、合作方或生产数据；
- 只存在于个人电脑、Notebook、网盘或未交付私有仓库中的关键模块；
- 构建时从浮动 URL 下载且没有版本、摘要和许可证的脚本、二进制、模型或数据；
- 需要阅读、逆向或探测 ReasLab/RA/IIPE 内部实现才能工作的逻辑；
- 无法对应到精确源码 revision 的参考镜像或测试报告。

### 2.3 规范用语

- `MUST / 必须`：不满足则不能进入生产验收；
- `SHOULD / 应`：默认要求；偏离时必须提供理由、风险、owner 和替代证据；
- `MAY / 可以`：可选能力，不影响基础合规。

## 3. 外部团队应提交什么

两条路线都从一个不可变 source release 开始。最外层必须包含：

```text
<agent-id>-delivery/
  delivery.yaml
  source/
  tests/
  fixtures/
  docs/
    architecture.md
    build-test.md
    configuration.md
    operations.md
    known-limitations.md
    upgrade-rollback.md
  sbom/
  licenses/
  SECURITY.md
  RELEASE-NOTES.md
  checksums.sha256
```

`delivery.yaml` 使用 [`templates/00-delivery.template.yaml`](templates/00-delivery.template.yaml)。路线特有文件如下。

### 3.1 路线 A 的必交文件

```text
source/
  AGENTS.md
  agent.yaml
  compatibility-map.yaml
  .agents/
    skills/
      <skill-name>/
        SKILL.md
        scripts/        # 可选
        references/     # 可选
        assets/         # 可选
  .codex/
    config.toml.example # 使用 MCP 时必需；不得包含 secret
  scripts/              # 可选
  services/             # 有自定义服务时必需
  evals/
```

模板和完整要求见 [`01-codex-agent-via-reaslab-agent.md`](01-codex-agent-via-reaslab-agent.md)。

### 3.2 路线 B 的必交文件

```text
source/
  agent-card.yaml
  acp-profile.yaml
  Dockerfile
  <agent source and lockfiles>
  protocol-examples/
    README.md
    initialize.jsonl
    prompt-success.jsonl
    prompt-refusal.jsonl
    prompt-error.jsonl
    cancel.jsonl
    load.jsonl
```

模板和完整要求见 [`02-generic-agent-via-acp.md`](02-generic-agent-via-acp.md)。

### 3.3 实验性辅助工具

第三方开源项目 [Agent Migrator](https://github.com/glhglhglh6/Agent-Migrator) 可以识别 Codex 与部分 ReasLab Agent 项目，并生成迁移计划、中间表示和两条标准路线的交付草稿。当前审查基线为提交 [`235d406`](https://github.com/glhglhglh6/Agent-Migrator/commit/235d406d4bb53bead68bdbc2ff27192639ed542e)。

该工具不属于 ReasLab Developer Kit，也不是官方验收器。使用时必须遵守以下边界：

- 优先使用 `detect` 和 `plan` 做项目盘点与路线选择；
- `convert` 输出始终视为 `draft`，必须按本规范逐项人工复核；
- 使用前移除源仓库中的凭据和客户数据，并对输出目录再次执行 Secret 扫描；
- 自动生成的 manifest、能力声明和协议样例不得替代实现证据；
- `verify` 或 `roundtrip` 通过不代表完成 G1 clean-room、G2 合同测试、G3 内部集成或 G4 ReasLab E2E。

## 4. 接收后的标准流程

| Gate | 负责人 | 通过条件 |
| --- | --- | --- |
| G0 范围与权利 | 双方产品/法务/安全 | route、源码边界、维护权、数据和例外已签字 |
| G1 Clean-room | ReasLab 接入负责人 | 非原作者可从交付包完成 build/test/package/run |
| G2 外部合同合规 | 外部团队为主 | 路线 A 的本地 Codex 评测通过，或路线 B 的 ACP conformance 全通过 |
| G3 内部集成 | ReasLab | RA 映射或 ACP 注册完成；未向外部开放内部源码 |
| G4 ReasLab E2E | 双方 | 实际 UI/BE/容器/Agent 链路、隔离、取消、恢复、产物和回滚通过 |

生产验收必须记录完整来源链：

```text
external source revision
  → ReasLab internal adapter/registration revision
  → built image digest
  → agent/ACP profile digest
  → runtime test evidence
```

“页面可以对话一次”、构建成功或镜像已上传，均不能单独作为接入完成证据。

## 5. 双方责任边界

| 事项 | 外部团队 | ReasLab |
| --- | --- | --- |
| 产品工作流、instructions、skills、业务逻辑和业务验收 | 定义、交付、解释、修复 | 审查、集成、必要的内部补丁 |
| ReasLab/RA/IIPE 源码和内部适配 | 不访问、不修改、不逆向 | 独立实现、保护、维护 |
| 源码、依赖、lockfile、SBOM、许可证和测试 | 完整交付 | clean-room 复现和治理 |
| 模型/Provider | 在交付文件中声明需求，不提交 secret | 按批准模式解析、注入或隔离凭据 |
| 镜像和平台注册 | 提供可复现构建材料 | 构建、签名、注册、部署、回滚 |
| 故障定位 | 提供其源码范围内的复现和脱敏证据 | 用内部证据定层，只对外披露必要结论 |
| 版本升级 | 提交新的不可变 source release 和迁移说明 | 决定导入、适配、验收和上线时间 |

## 6. 当前能力与目标能力的标注

本规范中的条款分三类：

- `BASELINE`：当前接入必须满足的基础合同；
- `OPTIONAL`：协议或平台允许，但不是生产接入最低条件；
- `RESERVED`：为后续版本保留，v0.1 不得假定已支持。

尤其需要注意：

- ReasLab ACP Profile 1 固定使用 ACP protocolVersion 1；上游 ACP 新版本不会自动成为 ReasLab 合同；
- 长任务 task ID、事件 cursor/replay、跨进程任务恢复在 v0.1 属于 `RESERVED`，除非项目合同另行冻结扩展 schema；
- `agent.yaml` 的公开 manifest 是产品声明，不替代源码交付、平台注册或运行验收；
- 路线 A 的“本地 Codex 与 ReasLab 双兼容”指共享同一份产品语义和资源，不表示两个宿主逐事件、逐工具、逐模型完全等价。

## 7. “接入就绪”的范围

本规范把外部交付物冻结到“接入就绪”，不承诺自动安装：

- 路线 A 收包后，ReasLab 仍需完成产品对象到 `reaslab-agent` 的内部映射、镜像装配和 E2E；这是保护内部代码和长期可维护性的边界；
- 路线 B 若 ACP conformance 全通过，ReasLab 原则上只需登记 Agent ID、精确镜像 digest、workdir、command 和展示信息，再做 ReasLab E2E；不要求外部团队针对内部源码反复猜测修改；
- “上传后自动注册”依赖本规范配套的 schema、generated types、mock host、conformance runner 和 manifest-driven registry，以带版本和哈希的 Developer Kit 发布后才能实现。

在 Developer Kit 冻结前，本 v0.1 是双方评审和首批接入的权威人类可读合同。

## 8. 文档索引

- [`01-codex-agent-via-reaslab-agent.md`](01-codex-agent-via-reaslab-agent.md)：基于 Codex 的 Agent 接入 reaslab-agent/ReasLab；
- [`02-generic-agent-via-acp.md`](02-generic-agent-via-acp.md)：其他 Agent 直接接入 ReasLab ACP；
- [`ACCEPTANCE-CHECKLIST.md`](ACCEPTANCE-CHECKLIST.md)：共同和分路线验收清单；
- [`templates/`](templates/)：可直接复制填写的交付模板。
