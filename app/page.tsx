import Link from 'next/link';
import { PageFooter, SiteShell } from './components/site-shell';

const toc = [{ id:'choose',label:'选择接入路线' },{ id:'principles',label:'共同原则' },{ id:'ready',label:'什么叫接入就绪' }];

export default function Home() {
  return <SiteShell toc={toc}><div className="doc-inner">
    <p className="eyebrow">External Agent Integration Specification</p>
    <h1>把你的 Agent<br />接入 ReasLab</h1>
    <p className="lead">一份面向外部开发团队的可执行接入合同。根据 Agent 的实现形态，选择经 ReasLab Agent 适配，或直接实现 ACP 标准接口。</p>
    <div className="hero-actions"><a className="button primary" href="#choose">选择接入路线 <span className="arrow">↓</span></a><Link className="button" href="/delivery">查看交付包</Link></div>

    <section className="decision" id="choose"><p className="section-kicker">01 · Route Decision</p><h2>先判断 Agent 由谁托管运行循环</h2><p>两条路线最终都进入 ReasLab，但对接面、运行时所有权和交付文件不同。模型名称不决定路线，Agent 的运行与交付形态才决定路线。</p>
      <div className="route-grid">
        <Link href="/guide/codex" className="route-card"><span className="route-badge">ROUTE A</span><h3>Codex Agent → RA</h3><p>适合以 AGENTS.md、skills、MCP、脚本和工具为主要能力的 Codex 项目。</p><div className="route-flow">产品包 → 内部 RA 适配<br />→ ACP → ReasLab</div><span className="route-link">阅读 Codex 接入规范 →</span></Link>
        <Link href="/guide/acp" className="route-card acp"><span className="route-badge">ROUTE B</span><h3>其他 Agent → ACP</h3><p>适合自带规划循环、会话状态机或独立运行时，并希望保留运行控制权的 Agent。</p><div className="route-flow">Agent 镜像 ──────────<br />→ ACP → ReasLab</div><span className="route-link">阅读 ACP 接入规范 →</span></Link>
      </div>
    </section>

    <section id="principles" className="principles"><div className="principle"><span className="principle-index">01</span><h3>单向源码交付</h3><p>外部团队提交完整可维护源码；ReasLab、RA、IIPE 内部源码不对外开放。</p></div><div className="principle"><span className="principle-index">02</span><h3>契约先于实现</h3><p>以版本化 manifest、schema、测试和精确 revision 固定双方边界。</p></div><div className="principle"><span className="principle-index">03</span><h3>全链路验收</h3><p>构建成功不等于接入完成；必须验证 UI、容器、Agent、隔离与回滚。</p></div></section>

    <section className="content-section" id="ready"><p className="section-kicker">02 · Definition of Ready</p><h2>“可以马上接入”意味着什么</h2><p>交付包应让 ReasLab 团队在不依赖原作者电脑、私有环境或口头知识的情况下，独立完成以下链路：</p><div className="codeblock"><div className="codebar"><span>handover pipeline</span></div><pre>clean checkout → build → test → package → run → diagnose → patch → upgrade / rollback</pre></div><div className="callout"><p className="callout-title">明确边界</p><p>路线 A 仍需要 ReasLab 完成内部 RA 映射和镜像装配；路线 B 在 ACP conformance 通过后，原则上只需内部注册和 ReasLab E2E。v0.1 不声称零人工自动安装。</p></div></section>
    <PageFooter />
  </div></SiteShell>;
}
