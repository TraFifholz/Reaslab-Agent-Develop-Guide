import type { Metadata } from 'next';
import { CodeBlock } from '../components/code-block';
import { PageFooter, SiteShell } from '../components/site-shell';

export const metadata: Metadata = { title: '交付包与模板' };
const toc=[{id:'common',label:'统一交付包'},{id:'route-a',label:'路线 A 文件'},{id:'route-b',label:'路线 B 文件'},{id:'templates',label:'下载模板'},{id:'tools',label:'实验性工具'},{id:'process',label:'接收流程'}];
const delivery=`<agent-id>-delivery/
├─ delivery.yaml
├─ source/
├─ tests/
├─ fixtures/
├─ docs/
│  ├─ architecture.md
│  ├─ build-test.md
│  ├─ configuration.md
│  ├─ operations.md
│  ├─ known-limitations.md
│  └─ upgrade-rollback.md
├─ sbom/
├─ licenses/
├─ SECURITY.md
├─ RELEASE-NOTES.md
└─ checksums.sha256`;
const manifest=`schemaVersion: "1.0"
route: codex-via-reaslab-agent-v1   # or acp-stdio-v1
agent:
  id: example-agent
  version: 1.0.0
source:
  revision: <full-commit-sha>
  signedRelease: <tag-or-release-id>
build:
  buildCommand: <clean-room-build-command>
  testCommand: <test-command>
contacts:
  external:
    productOwner: <name-and-email>
    engineeringOwner: <name-and-email>`;
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const files=[
  ['00-delivery.template.yaml','统一交付 manifest；两条路线都必须填写',`${basePath}/spec/templates/00-delivery.template.yaml`],
  ['agent.template.yaml','路线 A 的公开产品声明',`${basePath}/spec/templates/codex-via-reaslab-agent/agent.template.yaml`],
  ['compatibility-map.template.yaml','路线 A 的双宿主差异映射',`${basePath}/spec/templates/codex-via-reaslab-agent/compatibility-map.template.yaml`],
  ['agent-card.template.yaml','路线 B 的 Agent 展示与运行声明',`${basePath}/spec/templates/acp/agent-card.template.yaml`],
  ['acp-profile.template.yaml','路线 B 的协议能力与运行 profile',`${basePath}/spec/templates/acp/acp-profile.template.yaml`],
  ['protocol-examples/README.md','ACP JSONL 样例提交说明',`${basePath}/spec/templates/acp/protocol-examples/README.md`],
];

export default function Delivery(){return <SiteShell toc={toc}><article className="doc-inner content">
  <p className="eyebrow">Source Handover Contract</p><h1>交付包与模板</h1><p className="lead">从同一个不可变 source release 开始。ReasLab 收到包后，应能独立完成构建、测试、打包、运行、诊断和升级/回滚。</p>
  <section className="content-section" id="common"><p className="section-kicker">01 · Common Package</p><h2>统一的最外层目录</h2><div className="file-tree">{delivery}</div>
    <CodeBlock label="delivery.yaml · minimum shape">{manifest}</CodeBlock>
    <h3>共同禁止项</h3><ul><li>API key、token、password、生产 Cookie、许可证密钥与真实用户数据。</li><li>只存在于个人电脑、Notebook、网盘或未交付私有仓库的关键模块。</li><li>没有版本、摘要和许可证的浮动下载依赖。</li><li>需要读取、逆向或探测 ReasLab / RA / IIPE 内部实现才能工作的逻辑。</li><li>无法对应到精确 source revision 的镜像、测试报告或二进制。</li></ul>
  </section>
  <section className="content-section" id="route-a"><p className="section-kicker">02 · Route A</p><h2>Codex Agent → RA 的特有文件</h2>
    <div className="table-wrap"><table><thead><tr><th>文件</th><th>必须表达</th></tr></thead><tbody><tr><td>AGENTS.md</td><td>目标、边界、工作流、产物、验证与终态</td></tr><tr><td>.agents/skills/</td><td>完整 SKILL.md 及 scripts/references/assets</td></tr><tr><td>agent.yaml</td><td>稳定 ID、角色、命令、非敏感设置</td></tr><tr><td>compatibility-map.yaml</td><td>每个产品对象的 portable/mapped/local_only/reaslab_only 状态</td></tr><tr><td>.codex/config.toml.example</td><td>使用 MCP 时提交；只列变量名，不含 Secret</td></tr><tr><td>evals/</td><td>本地 Codex 和 ReasLab 共用的产品结果断言</td></tr></tbody></table></div>
  </section>
  <section className="content-section" id="route-b"><p className="section-kicker">03 · Route B</p><h2>其他 Agent → ACP 的特有文件</h2>
    <div className="table-wrap"><table><thead><tr><th>文件</th><th>必须表达</th></tr></thead><tbody><tr><td>agent-card.yaml</td><td>Agent 身份、能力、展示信息与精确 runtime</td></tr><tr><td>acp-profile.yaml</td><td>ACP 版本、方法、更新、恢复、Provider、资源与安全声明</td></tr><tr><td>Dockerfile</td><td>可复现、非 root、与目标 Linux 架构兼容</td></tr><tr><td>protocol-examples/*.jsonl</td><td>initialize、success、refusal、error、cancel、load</td></tr><tr><td>tests/ + fixtures/</td><td>conformance、隔离、重启、Secret 与回滚证据</td></tr></tbody></table></div>
  </section>
  <section className="content-section" id="templates"><p className="section-kicker">04 · Templates</p><h2>复制这些文件开始</h2>
    <div>{files.map(([name,desc,href])=><div className="download-row" key={name}><div className="download-meta"><div className="download-name">{name}</div><p className="download-desc">{desc}</p></div><a className="button" href={href} download>下载</a></div>)}</div>
    <div className="callout green"><p className="callout-title">完整原始规范</p><p>网站提供快速阅读层；仓库的 <code className="inline">spec/</code> 目录保留完整 Markdown 规范与模板，作为评审和版本差异的权威文本。</p></div>
  </section>
  <section className="content-section" id="tools"><p className="section-kicker">05 · Experimental Tooling</p><h2>Agent Migrator</h2>
    <p><a href="https://github.com/glhglhglh6/Agent-Migrator" target="_blank" rel="noreferrer"><strong>Agent Migrator ↗</strong></a> 是第三方维护的开源迁移 MVP，可识别 Codex 与部分 ReasLab Agent 项目，生成迁移计划、中间表示和两条标准路线的交付草稿。</p>
    <div className="callout warn"><p className="callout-title">仅用于辅助准备</p><p>当前审查基线为 <a href="https://github.com/glhglhglh6/Agent-Migrator/commit/235d406d4bb53bead68bdbc2ff27192639ed542e" target="_blank" rel="noreferrer"><code className="inline">235d406</code></a>。生成结果必须按本规范逐项人工复核；使用前应移除源仓库中的凭据和客户数据，并对输出目录再次进行 Secret 扫描。工具的 <code className="inline">verify</code> 或 <code className="inline">roundtrip</code> 通过，不代表已完成 clean-room、ACP conformance、内部集成或 ReasLab E2E。</p></div>
    <ul className="checklist"><li>优先使用 <code className="inline">detect</code> 和 <code className="inline">plan</code> 盘点项目与选择路线</li><li><code className="inline">convert</code> 的输出始终按 draft 处理，不得直接提交生产验收</li><li>不得用自动生成的 manifest、能力声明或协议样例替代实现证据</li><li>正式交付仍以本页模板、完整 Markdown 规范和 G0–G4 验收清单为准</li></ul>
  </section>
  <section className="content-section" id="process"><p className="section-kicker">06 · Intake Gates</p><h2>收包后的标准流程</h2>
    <div className="table-wrap"><table><thead><tr><th>Gate</th><th>通过条件</th></tr></thead><tbody><tr><td>G0 · 范围与权利</td><td>route、源码边界、维护权、数据和例外已冻结</td></tr><tr><td>G1 · Clean-room</td><td>非原作者从交付包完成 build/test/package/run</td></tr><tr><td>G2 · 外部合同</td><td>本地 Codex 评测或 ACP conformance 全通过</td></tr><tr><td>G3 · 内部集成</td><td>RA 映射或 ACP 注册完成，内部源码没有外泄</td></tr><tr><td>G4 · ReasLab E2E</td><td>真实链路、隔离、取消、恢复、产物与回滚通过</td></tr></tbody></table></div>
    <CodeBlock label="required provenance">{`external source revision\n  → ReasLab internal adapter / registration revision\n  → built image digest\n  → agent manifest / ACP profile digest\n  → runtime test evidence`}</CodeBlock>
  </section><PageFooter />
  </article></SiteShell>}
