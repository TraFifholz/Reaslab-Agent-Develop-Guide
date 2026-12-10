import type { Metadata } from 'next';
import Link from 'next/link';
import { PageFooter, SiteShell } from '../components/site-shell';

export const metadata: Metadata = { title: '附录 B · 交付模板下载' };

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const toc = [
  { id: 'common', label: '通用交付清单' },
  { id: 'ra-package', label: '路线 A：能力包模板' },
  { id: 'codex-map', label: '路线 A：Codex 映射模板' },
  { id: 'acp', label: '路线 B：ACP 模板' },
  { id: 'scripts', label: '自动化自检脚本（待公开）' },
];

const commonFiles = [
  [
    '00-delivery.template.yaml',
    '通用交付信息清单：记录版本、开发路线、研发单位署名、联系人、依赖锁与代表性测试样例',
    `${basePath}/spec/templates/00-delivery.template.yaml`,
  ],
];

const raPackageFiles = [
  [
    'ra-package/README.template.md',
    '能力包说明、依赖清单与三类样例（冒烟/典型/边界）复现记录提纲',
    `${basePath}/spec/templates/ra-package/README.template.md`,
  ],
  [
    'ra-package/package.template.json',
    '能力包定义模板（schemaVersion: 1、configSchema、skillGates）',
    `${basePath}/spec/templates/ra-package/package.template.json`,
  ],
  [
    'ra-package/subagent.template.json',
    '独立子角色定义模板（示例为只读审查角色）',
    `${basePath}/spec/templates/ra-package/subagent.template.json`,
  ],
  [
    'ra-package/expert.template.json',
    '面向用户的专家预设入口定义模板（可选）',
    `${basePath}/spec/templates/ra-package/expert.template.json`,
  ],
  [
    'ra-package/SKILL.template.md',
    '标准 SKILL.md 模板（含 frontmatter 与兼容本地/平台的脚本路径写法）',
    `${basePath}/spec/templates/ra-package/SKILL.template.md`,
  ],
];

const codexFiles = [
  [
    'codex-via-reaslab-agent/agent.template.yaml',
    '以本地 Codex 仓库结构交付时的对外角色、命令与配置声明（可选）',
    `${basePath}/spec/templates/codex-via-reaslab-agent/agent.template.yaml`,
  ],
  [
    'codex-via-reaslab-agent/compatibility-map.template.yaml',
    '本地 Codex 与 ReasLab 能力映射表（可选）',
    `${basePath}/spec/templates/codex-via-reaslab-agent/compatibility-map.template.yaml`,
  ],
];

const acpFiles = [
  [
    'acp/agent-card.template.yaml',
    '路线 B 的平台展示卡片、适用范围与免责说明',
    `${basePath}/spec/templates/acp/agent-card.template.yaml`,
  ],
  [
    'acp/acp-profile.template.yaml',
    '路线 B 的容器启动命令、超时、模型注入与会话恢复声明',
    `${basePath}/spec/templates/acp/acp-profile.template.yaml`,
  ],
  [
    'acp/protocol-examples/README.md',
    '路线 B 核心 ACP JSONL 交互样例目录说明',
    `${basePath}/spec/templates/acp/protocol-examples/README.md`,
  ],
];

function DownloadList({ items }: { items: string[][] }) {
  return (
    <div>
      {items.map(([name, desc, href]) => (
        <div className="download-row" key={name}>
          <div className="download-meta">
            <div className="download-name">{name}</div>
            <p className="download-desc">{desc}</p>
          </div>
          <a className="button" href={href} download>
            下载
          </a>
        </div>
      ))}
    </div>
  );
}

export default function DeliveryPage() {
  return (
    <SiteShell toc={toc}>
      <article className="doc-inner content md-article">
        <nav className="breadcrumb" aria-label="当前位置">
          <Link href="/">手册首页</Link>
          <span>/</span>
          <span>第四部分 · 附录</span>
          <span>/</span>
          <span className="breadcrumb-current">附录 B · 交付模板下载</span>
        </nav>

        <h1>附录 B：交付模板下载</h1>
        <p className="lead">
          按所选开发路线直接下载对应模板文件，替换其中的{' '}
          <code className="inline">&lt;...&gt;</code> 占位符即可。所有模板与完整 Markdown
          原文均同步保存在仓库的 <code className="inline">spec/</code> 目录中。
        </p>

        <section className="content-section" id="common">
          <p className="section-kicker">01 · Common Manifest</p>
          <h2>通用交付清单（所有路线）</h2>
          <DownloadList items={commonFiles} />
        </section>

        <section className="content-section" id="ra-package">
          <p className="section-kicker">02 · Route A (Recommended)</p>
          <h2>路线 A：能力包与 Expert 模板</h2>
          <p>
            对应{' '}
            <Link href="/quickstart" className="md-link">
              第 2 章 10 分钟快速上手
            </Link>{' '}
            与{' '}
            <Link href="/reference/package" className="md-link">
              第 5 章 能力包文件格式参考
            </Link>
            。
          </p>
          <DownloadList items={raPackageFiles} />
        </section>

        <section className="content-section" id="codex-map">
          <p className="section-kicker">03 · Route A (Local Codex Mapping)</p>
          <h2>本地 Codex 仓库映射模板（可选）</h2>
          <p>
            如果你希望直接沿用本地 Codex 项目目录（<code className="inline">AGENTS.md</code> +{' '}
            <code className="inline">.agents/skills/</code>）交付，可附带填写以下两份映射说明。
          </p>
          <DownloadList items={codexFiles} />
        </section>

        <section className="content-section" id="acp">
          <p className="section-kicker">04 · Route B (Standalone ACP)</p>
          <h2>路线 B：独立运行时 ACP 模板</h2>
          <p>
            对应{' '}
            <Link href="/reference/acp" className="md-link">
              第 6 章 独立运行时 ACP 协议参考
            </Link>
            。
          </p>
          <DownloadList items={acpFiles} />
        </section>

        <section className="content-section" id="scripts">
          <p className="section-kicker">05 · Self-Check Scripts (Coming Soon)</p>
          <h2>自动化自检脚本（待公开）</h2>
          <div className="callout">
            <p className="callout-title">脚本整理中</p>
            <p>
              面向路线 A 的 <code className="inline">tools/check_package.py</code> 与面向路线 B 的{' '}
              <code className="inline">tools/check_acp.py</code>{' '}
              将在手册正式定稿后一并在此页提供下载。详情见{' '}
              <Link href="/testing#43-自动化自检脚本待公开" className="md-link">
                第 4 章 §4.3 自动化自检脚本（待公开）
              </Link>
              。
            </p>
          </div>
        </section>

        <nav className="chapter-nav" aria-label="章节跳转">
          <Link href="/acceptance" className="chapter-nav-card">
            <span className="chapter-nav-dir">← 上一章</span>
            <span className="chapter-nav-title">附录 A · 上线前核对单</span>
          </Link>
          <Link href="/" className="chapter-nav-card next">
            <span className="chapter-nav-dir">返回 →</span>
            <span className="chapter-nav-title">手册首页</span>
          </Link>
        </nav>

        <PageFooter />
      </article>
    </SiteShell>
  );
}
