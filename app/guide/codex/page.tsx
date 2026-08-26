import type { Metadata } from 'next';
import Link from 'next/link';
import { CodeBlock } from '../../components/code-block';
import { PageFooter, SiteShell } from '../../components/site-shell';

export const metadata: Metadata = { title: 'Codex Agent 经 RA 接入' };
const toc = [
  {id:'scope',label:'范围与架构'},{id:'compatibility',label:'双宿主兼容'},{id:'package',label:'交付目录'},
  {id:'contracts',label:'文件合同'},{id:'tools',label:'工具与服务'},{id:'verify',label:'验证与完成定义'},
];
const tree = `source/
├─ AGENTS.md
├─ agent.yaml
├─ compatibility-map.yaml
├─ .agents/skills/<skill-id>/
│  ├─ SKILL.md
│  ├─ scripts/          # optional
│  ├─ references/       # optional
│  └─ assets/           # optional
├─ .codex/config.toml.example
├─ scripts/             # optional
├─ services/            # MCP / sidecar source
├─ tests/
├─ evals/
├─ fixtures/
└─ docs/`;

export default function CodexGuide() {
  return <SiteShell toc={toc}><article className="doc-inner content">
    <p className="eyebrow">Route A · codex-via-reaslab-agent-v1</p>
    <h1>基于 Codex 的 Agent<br />通过 RA 接入</h1>
    <p className="lead">外部团队交付一个能在干净 Codex 项目中运行的产品包；ReasLab 在内部完成 RA（ReasLab Agent）映射、产品镜像装配与 ACP 接入。</p>

    <section className="content-section" id="scope"><p className="section-kicker">01 · Scope</p><h2>产品内核，两种宿主装配</h2>
      <p>这条路线适合主要能力由项目 instructions、skills、MCP、脚本、数据或少量服务组成的 Agent。外部团队不需要、也不能获取 RA 或 ReasLab 内部源码。</p>
      <CodeBlock label="architecture">{`产品语义 / skills / 工具\n├─ 本地 Codex：AGENTS.md + .agents/skills + MCP/config\n└─ ReasLab：内部 RA adapter + product image + ACP`}</CodeBlock>
      <div className="callout"><p className="callout-title">路线判断</p><p>“使用 Codex 模型或 API”不等于路线 A。只有产品能以 Codex 项目包表达主要工作流，且愿意让 RA 承担平台运行时，才选择本路线。</p></div>
    </section>

    <section className="content-section" id="compatibility"><p className="section-kicker">02 · Compatibility</p><h2>本地 Codex 与 ReasLab 的兼容边界</h2>
      <h3>可以直接共享</h3><div className="table-wrap"><table><thead><tr><th>对象</th><th>本地 Codex</th><th>ReasLab / RA</th></tr></thead><tbody>
        <tr><td>产品目标与边界</td><td>AGENTS.md</td><td>由内部 adapter 注入</td></tr>
        <tr><td>工作流</td><td>.agents/skills</td><td>作为产品 skills 打包</td></tr>
        <tr><td>脚本、模板、资料</td><td>skill resources</td><td>原样或审查后打包</td></tr>
        <tr><td>工具 schema</td><td>MCP / tool 定义</td><td>映射为 RA 可调用工具</td></tr>
        <tr><td>评测集</td><td>本地运行</td><td>ReasLab E2E 运行</td></tr>
      </tbody></table></div>
      <h3>必须映射</h3><div className="table-wrap"><table><thead><tr><th>对象</th><th>必须说明的差异</th></tr></thead><tbody>
        <tr><td>MCP</td><td>transport、命令或 URL、schema、健康检查、Secret 名称与 mock</td></tr>
        <tr><td>自定义工具</td><td>工具 ID、JSON Schema、权限、超时、取消、幂等和文件/网络范围</td></tr>
        <tr><td>角色 / 子 Agent</td><td>角色 instructions、skills、模型能力与文件权限</td></tr>
        <tr><td>模型与权限</td><td>能力要求、fallback、最小读写目录、网络域和危险操作</td></tr>
        <tr><td>终态</td><td>完成、等待用户、内部继续、失败与取消的判定</td></tr>
      </tbody></table></div>
      <div className="callout warn"><p className="callout-title">不保证逐事件等价</p><p>session ID、历史压缩、模型、reasoning 参数、审批弹窗、联网能力、工具调度顺序和 UI 展示由宿主决定。双兼容指共享产品语义与资源，不指逐 token 相同。</p></div>
    </section>

    <section className="content-section" id="package"><p className="section-kicker">03 · Delivery Package</p><h2>外部团队必须提交的 source 目录</h2><div className="file-tree">{tree}</div>
      <p>外层还必须包含统一的 <code className="inline">delivery.yaml</code>、lockfiles、SBOM、许可证、测试证据、运维与升级/回滚材料。</p>
      <Link className="button" href="/delivery">下载路线 A 模板 →</Link>
    </section>

    <section className="content-section" id="contracts"><p className="section-kicker">04 · File Contracts</p><h2>三个核心文件合同</h2>
      <h3>AGENTS.md</h3><p>必须说明目标、non-goals、输入与产物、skill/tool 调用条件、文件边界、验证命令、失败/拒绝/等待用户语义，以及安全和专业免责声明。不得依赖个人目录、个人 Codex Home、个人 skill 或未交付 MCP。</p>
      <h3>agent.yaml</h3><p>公开稳定 Agent ID、名称、描述、角色、可见命令和非敏感配置 schema。它是产品声明，不是部署描述，也不替代源码、测试和验收。</p>
      <h3>compatibility-map.yaml</h3><p>逐项覆盖 instructions、skills、MCP、tools、roles、settings、artifacts 与 session 行为。每项必须标为：</p>
      <div className="table-wrap"><table><thead><tr><th>状态</th><th>含义</th></tr></thead><tbody>
        <tr><td><code className="inline">portable</code></td><td>两个宿主原样共享</td></tr><tr><td><code className="inline">mapped</code></td><td>需要 ReasLab 内部 RA 适配</td></tr>
        <tr><td><code className="inline">local_only</code></td><td>仅本地 Codex 存在，ReasLab 明确降级</td></tr><tr><td><code className="inline">reaslab_only</code></td><td>由 ReasLab/RA 提供，本地不承诺</td></tr>
      </tbody></table></div>
    </section>

    <section className="content-section" id="tools"><p className="section-kicker">05 · Tools & Runtime</p><h2>工具设计和 Headless 约束</h2>
      <ol><li>确定性文件/脚本能力，随 skill 交付。</li><li>可复用外部能力，优先提供标准 MCP server。</li><li>深度接入 RA 事件或角色的能力，提供 typed tool contract，由 ReasLab 编写内部 adapter。</li><li>外部 SaaS 必须有数据边界、SLA、mock 和退出方案。</li></ol>
      <p>ReasLab 内 Agent 运行在无交互容器中。必需流程不得打开 GUI、等待 TTY 或把日志写入 ACP stdout；取消时必须收敛子进程。需要用户决策时，应返回可展示的问题，而不是在进程内阻塞。</p>
      <div className="callout green"><p className="callout-title">模型与凭据</p><p>外部包只声明模型能力要求和 fallback。ReasLab 在运行时解析 Provider 与凭据；交付包不得固定 API key，也不得复制 Codex 登录态。</p></div>
    </section>

    <section className="content-section" id="verify"><p className="section-kicker">06 · Verification</p><h2>双宿主验证与完成定义</h2>
      <ul className="checklist"><li>clean-room 本地 Codex 能发现 AGENTS.md 和全部 skills</li><li>成功、输入不足、工具失败、拒绝和取消案例可复现</li><li>compatibility map 的每个 mapped 项有内部 owner 与验收案例</li><li>内部 RA adapter 和独立产品镜像完成</li><li>实际 ReasLab UI → BE → container → Agent 链路通过</li><li>来源链覆盖 source revision → internal revision → image digest → runtime evidence</li></ul>
      <div className="callout"><p className="callout-title">完成定义</p><p>本地 Codex 能运行只是路线 A 的输入门槛。只有 RA 映射、ReasLab E2E、隔离、Secret、取消、恢复与回滚共同通过，才算接入完成。</p></div>
    </section>
    <PageFooter />
  </article></SiteShell>;
}
