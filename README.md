# ReasLab 领域智能体开发与合作手册

在线阅读地址：https://trafifholz.github.io/Reaslab-Agent-Develop-Guide/

本仓库托管 **ReasLab 领域智能体开发与合作手册（v0.2）** 的完整 Markdown 原文（`spec/`）及静态文档站源码（Next.js 静态导出，通过 GitHub Actions 自动部署至 GitHub Pages）。

## 手册结构

- `spec/README.md`：手册目录主页
- `spec/01-collaboration.md`：第 1 章 合作方式与路线选择
- `spec/02-quickstart.md`：第 2 章 10 分钟快速上手
- `spec/03-building-domain-agent.md`：第 3 章 领域智能体开发指南
- `spec/04-testing-and-release.md`：第 4 章 测试、联合复测与上线（含自动化自检脚本占位）
- `spec/05-package-reference.md`：第 5 章 能力包文件格式参考
- `spec/06-acp-reference.md`：第 6 章 独立运行时 ACP 协议参考
- `spec/07-source-and-compliance.md`：第 7 章 源码、署名与安全约定
- `spec/ACCEPTANCE-CHECKLIST.md`：附录 A 上线前核对单
- `spec/templates/`：附录 B 交付模板文件

## 本地构建

```bash
npm ci
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/Reaslab-Agent-Develop-Guide npm run build:pages
```
