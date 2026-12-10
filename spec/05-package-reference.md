[手册首页](README.md) › 第 5 章 能力包文件格式参考

# 第 5 章 能力包文件格式参考

> **本章定位**：路线 A（能力包 / Expert）的配置文件字段字典与格式约定。动手写配置时按需查阅即可。

---

## 5.1 通用格式约定

- **文件编码**：所有 JSON、YAML、Markdown 与脚本统一使用 UTF-8 编码、LF 换行。
- **命名风格**：目录名、ID 和配置键统一使用小写 ASCII 字母、数字和连字符（`lowercase-kebab-case`）。
- **引用一致**：`packages/*.json` 中列出的 Skill 与 Subagent 名称，必须能在本包目录内（或平台已有共享资产中）解析到。导入平台时，北大维护团队会按统一资产目录规则映射最终内部前缀，合作方只需保证包内互相引用一致即可。

---

## 5.2 能力包定义：`packages/<package-id>.json`

用于将一组 Skill、子角色、用户可调参数和协作说明组合成一个独立的能力包。完整模板见 [templates/ra-package/package.template.json](templates/ra-package/package.template.json)。

### 字段表

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | :---: | --- |
| `schemaVersion` | `integer` | 是 | 固定为 `1` |
| `id` | `string` | 是 | 能力包唯一标识，使用 `lowercase-kebab-case` 或下划线格式 |
| `name` | `string` | 是 | 面向用户的简短展示名称 |
| `description` | `string` | 是 | 一句话说明本能力包适用范围 |
| `skills` | `string[]` | 是 | 本包包含的 Skill 名称列表（与 `skills/<name>/SKILL.md` 中的 `name` 对应） |
| `subagents` | `string[]` | 是 | 本包包含的子角色 ID 列表（无子角色时填 `[]`） |
| `instructions` | `string` | 是 | 启用本包后注入给主会话的协作说明，简明交代各 Skill/角色的配合方式与输出约定 |
| `configSchema` | `object` | 否 | 暴露给用户界面调节的**非敏感**运行参数定义（结构见下表） |
| `skillGates` | `object` | 否 | 按 `configSchema` 的取值条件决定是否激活指定 Skill |

### `configSchema` 单项属性

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | :---: | --- |
| `label` | `string` | 是 | 界面显示名称 |
| `type` | `string` | 是 | 支持 `"boolean"`、`"select"`、`"integer"`、`"string"` |
| `default` | 与 `type` 一致 | 是 | 默认值 |
| `description` | `string` | 否 | 参数说明 |
| `choices` | `string[]` | `type="select"` 时必填 | 合法选项列表 |
| `minimum` / `maximum` | `integer` | 否 | `type="integer"` 时的取值上下限 |

### `skillGates` 示例

当配置项 `verification` 为 `"independent"` 时才加载 `domain-verify` 技能：

```json
"skillGates": {
  "domain-verify": {
    "setting": "verification",
    "equals": "independent"
  }
}
```

---

## 5.3 子角色定义：`subagents/<role-id>.json`

每个子角色单独一个 JSON 文件。完整模板见 [templates/ra-package/subagent.template.json](templates/ra-package/subagent.template.json)。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | :---: | --- |
| `schemaVersion` | `integer` | 是 | 固定为 `1` |
| `id` | `string` | 是 | 角色唯一标识（与文件名一致） |
| `description` | `string` | 是 | 说明角色职责，供主会话判断何时派发任务 |
| `developerInstructions` | `string` | 是 | 角色的系统指令（输入约定、执行步骤、返回格式） |
| `skills` | `string[]` | 是 | 该角色默认加载的 Skill 名称列表 |
| `sandbox` | `string` | 是 | 文件系统权限：`"workspace_write"`（可读写工作区）或 `"read_only"`（只读，推荐用于独立审查角色） |

> 不要在角色 JSON 中写死特定模型名或写入 `null` 占位字段；如某角色对长上下文或推理能力有特别偏好，在 `README.md` 中备注即可。

---

## 5.4 专家预设定义：`experts/<expert-id>.json`（可选）

如果希望用户在 ReasLab 界面里直接按领域名称选中你的专家入口（无需手动勾选能力包），可附带一份 Expert 定义文件。模板见 [templates/ra-package/expert.template.json](templates/ra-package/expert.template.json)。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | :---: | --- |
| `schemaVersion` | `integer` | 是 | 固定为 `1` |
| `id` | `string` | 是 | 专家预设标识 |
| `name` | `string` | 是 | 界面展示名称 |
| `prompt` | `string` | 是 | 该专家的顶层定位与总工作流提示 |
| `packages` | `string[]` | 是 | 预启用的能力包 ID 列表（可引用本包或平台公共写作/调研包） |
| `skills` | `string[]` | 否 | 额外直接挂载的 Skill 列表（通常填 `[]`，通过 `packages` 组织） |
| `subagents` | `string[]` | 否 | 额外直接挂载的子角色列表（通常填 `[]`） |

---

## 5.5 技能文件：`skills/<skill-name>/SKILL.md`

每个技能是一个独立目录，结构如下：

```text
skills/<skill-name>/
├── SKILL.md           # 必选：含 YAML frontmatter 与操作说明
├── scripts/           # 可选：确定性计算、绘图、验算脚本
├── references/        # 可选：公式手册、参数表、参考资料
└── assets/            # 可选：代码模板、静态资源
```

### YAML Frontmatter 要求

```markdown
---
name: <skill-name>
description: <说明何时触发以及何时不要触发本技能>
---
```

- `name` 必须与父目录名 `<skill-name>` 完全一致。
- 在正文中调用 `scripts/` 下的脚本时，推荐使用带默认值的路径写法 `${SKILL_ROOT:-skills/<skill-name>}/scripts/<file>.py`，确保本地仓库根目录与平台部署环境均可直接解析。

---

## 5.6 本地 Codex 项目兼容映射（可选）

如果合作方仓库采用标准本地 Codex 目录（`AGENTS.md` + `.agents/skills/` + `.codex/config.toml.example`）交付，需附带两份 YAML 映射文件帮助完成导入：
- [templates/codex-via-reaslab-agent/agent.template.yaml](templates/codex-via-reaslab-agent/agent.template.yaml)：声明对外公开的角色、命令与非敏感配置项。
- [templates/codex-via-reaslab-agent/compatibility-map.template.yaml](templates/codex-via-reaslab-agent/compatibility-map.template.yaml)：逐项标明各能力属于 `portable`（原样共享）、`mapped`（需平台适配）、`local_only`（仅本地生效）还是 `reaslab_only`（由平台提供）。

---

## 相关主题

- [第 2 章 10 分钟快速上手](02-quickstart.md) —— 对照一个完整的迷你能力包实例
- [附录 B：RA 能力包模板](templates/ra-package/) —— 可直接复制的 JSON 与 `SKILL.md` 模板
- [第 6 章 独立运行时 ACP 协议参考](06-acp-reference.md) —— 路线 B 的协议字典

---

**导航**：[← 第 4 章 测试、联合复测与上线](04-testing-and-release.md) | [手册首页](README.md) | [下一章：第 6 章 独立运行时 ACP 协议参考 →](06-acp-reference.md)
