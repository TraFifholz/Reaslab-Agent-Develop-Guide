import Link from 'next/link';
import { PageFooter, SiteShell } from './components/site-shell';

const toc = [
  { id: 'routes', label: '两种开发路线' },
  { id: 'steps', label: '从立项到上线 4 步' },
  { id: 'contents', label: '手册完整目录' },
];

export default function Home() {
  return (
    <SiteShell toc={toc}>
      <div className="doc-inner">
        <p className="eyebrow">ReasLab Domain Agent Handbook · v0.2</p>
        <h1>
          ReasLab 领域智能体
          <br />
          开发与合作手册
        </h1>
        <p className="lead">
          面向高校、科研院所与行业合作团队的开发与上线指南。
          <strong>合作单位专注领域算法与核心开发，北大 ReasLab 团队负责提供运行环境、上线前联合复测及平台发布运维</strong>
          ，所有上线成果显式标注合作单位与研发团队署名。
        </p>
        <div className="hero-actions">
          <Link className="button primary" href="/collaboration">
            先看合作方式与分工 <span className="arrow">→</span>
          </Link>
          <Link className="button" href="/quickstart">
            10 分钟快速上手
          </Link>
          <Link className="button" href="/delivery">
            下载模板文件
          </Link>
        </div>

        <section className="decision" id="routes">
          <p className="section-kicker">01 · Two Development Routes</p>
          <h2>两种开发路线：先选最省事的那一条</h2>
          <p>
            绝大多数科研与工程领域任务，只需把已有脚本、求解器或研究流程做成能力包即可快速上线；只有具备专有自主搜索循环的特殊智能体，才需要独立实现通信协议。
          </p>
          <div className="route-grid">
            <Link href="/quickstart" className="route-card">
              <span className="route-badge">路线 A · 推荐（80%+ 场景）</span>
              <h3>基于 ReasLab 能力包开发</h3>
              <p>
                适合已有求解器、Python / C++ / Fortran / CUDA 算法、数据处理脚本或清晰研究方法的团队。直接复用平台对话循环、多模型切换、文件工作区与只读审查能力。
              </p>
              <div className="route-flow">
                领域脚本 / MCP 算子 + SKILL.md + package.json
                <br />→ 导入 ReasLab 统一运行时上线
              </div>
              <span className="route-link">从 10 分钟快速上手开始 →</span>
            </Link>
            <Link href="/reference/acp" className="route-card acp">
              <span className="route-badge">路线 B · 独立运行时</span>
              <h3>独立智能体通过 ACP 接入</h3>
              <p>
                适合本身带有定制规划循环、专有状态机或独立引擎（例如形式化定理探索与反例搜索引擎），希望保留独立运行循环的智能体。
              </p>
              <div className="route-flow">
                独立 Agent 容器镜像 + ACP stdio 协议
                <br />→ 托管运行并接入 ReasLab 界面
              </div>
              <span className="route-link">查看 ACP 协议参考与最小骨架 →</span>
            </Link>
          </div>
        </section>

        <section className="decision" id="steps">
          <p className="section-kicker">02 · Collaboration Workflow</p>
          <h2>从立项到上线的 4 个步骤</h2>
          <p>
            双方各定一位技术联系人，按四步推进，开发与平台工作各司其职（详见{' '}
            <Link href="/collaboration" className="md-link">
              第 1 章 合作方式与路线选择
            </Link>
            ）。
          </p>
          <div className="steps-grid">
            <div className="step-card">
              <span className="step-num">STEP 01</span>
              <h3>对齐想法</h3>
              <p>明确领域任务、脱敏样例、验算方法、开发路线与署名信息。</p>
            </div>
            <div className="step-card">
              <span className="step-num">STEP 02</span>
              <h3>本地开发与自测</h3>
              <p>封装计算工具与 Skill（或独立 Agent），在本地跑通小样例后打包提交。</p>
            </div>
            <div className="step-card">
              <span className="step-num">STEP 03</span>
              <h3>联合复测</h3>
              <p>北大团队在干净环境独立复跑并换参验证，双方配合收口问题。</p>
            </div>
            <div className="step-card">
              <span className="step-num">STEP 04</span>
              <h3>试用与发布</h3>
              <p>小范围试用确认稳定后带署名正式发布，后续按新版本平滑迭代。</p>
            </div>
          </div>
        </section>

        <section className="decision" id="contents">
          <p className="section-kicker">03 · Manual Contents</p>
          <h2>手册完整目录</h2>
          <div className="toc-grid">
            <div className="toc-part">
              <p className="toc-part-title">第一部分 · 合作说明</p>
              <ul>
                <li>
                  <Link href="/collaboration">第 1 章 合作方式与路线选择</Link>
                  <span>分工、署名、两条开发路线对比、立项到上线 4 步骤</span>
                </li>
              </ul>
            </div>
            <div className="toc-part">
              <p className="toc-part-title">第二部分 · 快速上手</p>
              <ul>
                <li>
                  <Link href="/quickstart">第 2 章 10 分钟快速上手</Link>
                  <span>以真实 Python 排产与验算脚本为例，手把手跑通最小能力包</span>
                </li>
              </ul>
            </div>
            <div className="toc-part">
              <p className="toc-part-title">第三部分 · 开发与上线指南</p>
              <ul>
                <li>
                  <Link href="/guide">第 3 章 领域智能体开发指南</Link>
                  <span>工具与大模型分工、Skill/审查、独立进程 MCP、HTML 预览、本地 Codex 调试</span>
                </li>
                <li>
                  <Link href="/testing">第 4 章 测试、联合复测与上线</Link>
                  <span>4 类样例、打包清单、自动化自检脚本（待公开）、联合复测与发布</span>
                </li>
              </ul>
            </div>
            <div className="toc-part">
              <p className="toc-part-title">第四部分 · 参考手册与附录</p>
              <ul>
                <li>
                  <Link href="/reference/package">第 5 章 能力包文件格式参考</Link>
                  <span>packages / subagents / experts / SKILL.md 字段字典</span>
                </li>
                <li>
                  <Link href="/reference/acp">第 6 章 独立运行时 ACP 协议参考</Link>
                  <span>容器规则、7 个核心方法、结构化错误码与 Python 最小骨架</span>
                </li>
                <li>
                  <Link href="/compliance">第 7 章 源码、署名与安全约定</Link>
                  <span>源码范围、知识产权与署名、GPL 进程隔离与安全要点</span>
                </li>
                <li>
                  <Link href="/acceptance">附录 A · 上线前核对单</Link>
                  <span>合作方提交前自查与上线前联合复测勾对表</span>
                </li>
                <li>
                  <Link href="/delivery">附录 B · 交付模板下载</Link>
                  <span>能力包 JSON/Markdown 模板、通用清单与 ACP 模板直接下载</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <PageFooter />
      </div>
    </SiteShell>
  );
}
