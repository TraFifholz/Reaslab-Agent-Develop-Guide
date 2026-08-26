# ReasLab Agent Developer Guide

面向外部开发团队的 ReasLab Agent 接入规范网站。

在线阅读（GitHub Pages）：[trafifholz.github.io/Reaslab-Agent-Develop-Guide](https://trafifholz.github.io/Reaslab-Agent-Develop-Guide/)

当前包含两条标准路线：

- `codex-via-reaslab-agent-v1`：基于 Codex 的 Agent 提交产品包，由 ReasLab 内部通过 RA 适配并接入；
- `acp-stdio-v1`：其他 Agent 实现 ReasLab ACP Profile 1，以 JSON-RPC 2.0 / JSONL over stdio 直接接入。

网站提供快速阅读层；[`spec/`](spec/) 保留完整 Markdown 规范、验收清单和可复制模板。后续 RA API Reference 可以沿现有文档信息架构扩展。

## Local development

要求 Node.js 22.13+。

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。

## Verification

```bash
npm run lint
npm run build
npm run build:pages
```

## Structure

```text
app/          # 文档站页面与组件
public/spec/  # 网站下载使用的规范与模板
spec/         # 版本化的完整原始规范
.openai/      # Sites 发布配置
.github/      # GitHub Pages 自动部署
```

## Security boundary

本仓库只包含公开接入合同、模板和示例，不包含 ReasLab、RA、IIPE 的内部源码、生产配置或凭据。外部交付包不得提交任何 API key、token、用户数据或其他 Secret。
