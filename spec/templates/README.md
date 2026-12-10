[手册首页](../README.md) › 附录 B 交付模板文件

# 附录 B：交付模板文件

> **使用方式**：按所选开发路线直接复制对应目录的模板文件，替换 `<...>` 占位符并删除不需要的示例注释即可。

---

## 1. 通用交付清单（所有路线）

- [`00-delivery.template.yaml`](00-delivery.template.yaml) —— 记录版本、路线、研发单位署名、联系人、运行环境、开源许可与代表性测试样例。

## 2. 路线 A：能力包与 Expert 模板（推荐）

位于 [`ra-package/`](ra-package/)，字段说明见 [第 5 章 能力包文件格式参考](../05-package-reference.md)：

| 模板文件 | 用途 |
| --- | --- |
| [`ra-package/README.template.md`](ra-package/README.template.md) | 能力包简介、依赖清单与样例复现说明提纲 |
| [`ra-package/package.template.json`](ra-package/package.template.json) | 能力包定义（`schemaVersion: 1`、`configSchema`、`skillGates`） |
| [`ra-package/subagent.template.json`](ra-package/subagent.template.json) | 独立子角色定义（执行角色 / 只读审查角色） |
| [`ra-package/expert.template.json`](ra-package/expert.template.json) | 面向用户的专家预设入口定义（可选） |
| [`ra-package/SKILL.template.md`](ra-package/SKILL.template.md) | 标准 `SKILL.md` 模板（含 frontmatter 与脚本调用写法） |

### 本地 Codex 仓库映射模板（可选）

如果以本地 Codex 仓库结构交付（`AGENTS.md` + `.agents/skills/`），附带填写 [`codex-via-reaslab-agent/`](codex-via-reaslab-agent/)：
- [`codex-via-reaslab-agent/agent.template.yaml`](codex-via-reaslab-agent/agent.template.yaml) —— 对外角色、命令与非敏感配置声明
- [`codex-via-reaslab-agent/compatibility-map.template.yaml`](codex-via-reaslab-agent/compatibility-map.template.yaml) —— 本地 Codex 与 ReasLab 能力映射表

## 3. 路线 B：独立运行时 ACP 模板

位于 [`acp/`](acp/)，协议细节见 [第 6 章 独立运行时 ACP 协议参考](../06-acp-reference.md)：

- [`acp/agent-card.template.yaml`](acp/agent-card.template.yaml) —— 平台展示卡片、适用范围与说明
- [`acp/acp-profile.template.yaml`](acp/acp-profile.template.yaml) —— 容器启动命令、资源/超时、模型注入与会话模式
- [`acp/protocol-examples/README.md`](acp/protocol-examples/README.md) —— 协议交互样例记录格式说明

---

**导航**：[← 附录 A 上线前核对单](../ACCEPTANCE-CHECKLIST.md) | [手册首页](../README.md)
