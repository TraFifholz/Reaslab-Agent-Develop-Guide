# ReasLab 领域智能体开发与合作手册

> **适用对象**：希望在 ReasLab 上开发并发布领域智能体的合作单位负责人、科研人员与开发工程师  
> **在线地址**：[ReasLab Agent Developer Guide](https://trafifholz.github.io/Reaslab-Agent-Develop-Guide/)

ReasLab 面向高校、科研院所与行业团队开放合作。合作团队可以把自己积累的算法、求解器、仿真程序或研究方法做成领域智能体并发布到 ReasLab 平台——**合作方专注领域内容与核心开发，北大 ReasLab 团队负责提供运行环境、上线前联合复测以及平台发布与运维**，所有上线成果均显式标注合作单位与研发团队署名。

---

## 手册目录（Contents）

本手册按“先了解合作、再动手跑通、随后按需查专题与参考”的顺序编排，你可以从头阅读，也可以直接跳到当前需要的章节：

### 第一部分 · 合作说明
- [第 1 章 合作方式与路线选择](01-collaboration.md) —— 双方如何配合、成果如何署名、两种开发路线怎么选、从立项到上线的 4 个步骤

### 第二部分 · 快速上手
- [第 2 章 10 分钟快速上手](02-quickstart.md) —— 从一个真实的 Python 求解脚本出发，一步步做出最小可运行的领域智能体并在本地跑通

### 第三部分 · 开发与上线指南
- [第 3 章 领域智能体开发指南](03-building-domain-agent.md) —— 计算工具与大模型怎么分工、Skill 与独立验算怎么写、如何用独立进程 MCP 封装 C++/Fortran/GPL 求解器、结果可视化预览、本地 Codex 调试方法
- [第 4 章 测试、联合复测与上线](04-testing-and-release.md) —— 如何准备小规模测试样例、提交哪些文件、自动化自检脚本（待公开）、上线前联合复测看什么、试用与后续版本更新

### 第四部分 · 参考手册与附录
- [第 5 章 能力包文件格式参考](05-package-reference.md) —— `packages/*.json`、`subagents/*.json`、`experts/*.json`、`SKILL.md` 字段表与编写规范
- [第 6 章 独立运行时 ACP 协议参考](06-acp-reference.md) —— 容器运行规则、7 个核心 JSON-RPC 方法、模型注入、结构化错误码与 Python 最小骨架
- [第 7 章 源码、署名与安全约定](07-source-and-compliance.md) —— 源码交付范围、知识产权与署名、开源协议（含 GPL 隔离）及运行期安全说明
- [附录 A：上线前核对单](ACCEPTANCE-CHECKLIST.md) —— 合作方提交前自查表与上线前联合复核表
- [附录 B：交付模板文件](templates/README.md) —— 可直接复制改写的配置文件与能力包模板

---

## 按需求快速跳转

- **我负责牵头合作，想先看怎么分工、大概怎么做**：读 [第 1 章 合作方式与路线选择](01-collaboration.md) 和 [第 7 章 §7.2 知识产权与署名](07-source-and-compliance.md#72-知识产权与署名)（约 5 分钟）。
- **我手里有算法或脚本，想先动手跑出一个例子**：直接看 [第 2 章 10 分钟快速上手](02-quickstart.md)。
- **我的算法是 C++ / Fortran / CUDA，或者依赖 GPL 求解器**：看 [第 3 章 §3.4 用独立进程 MCP 封装算法与求解器](03-building-domain-agent.md#34-用独立进程-mcp-封装算法与求解器)。
- **我已经有自己完整的独立 Agent 框架，想直接接到 ReasLab**：看 [第 6 章 独立运行时 ACP 协议参考](06-acp-reference.md)。
- **在 ReasLab 里编译 LaTeX、跑 Python 或画图时有哪些环境注意点**：看 [第 3 章 §3.7 ReasLab 运行环境常见注意点](03-building-domain-agent.md#37-reaslab-运行环境常见注意点)。
- **已经开发好了，准备打包提交上线**：看 [第 4 章 测试、联合复测与上线](04-testing-and-release.md) 和 [附录 A：上线前核对单](ACCEPTANCE-CHECKLIST.md)。

---

**导航**：**手册首页** | [下一章：第 1 章 合作方式与路线选择 →](01-collaboration.md)
