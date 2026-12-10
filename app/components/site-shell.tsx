'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

type NavGroup = {
  label: string;
  items: { label: string; href: string }[];
};

const navGroups: NavGroup[] = [
  {
    label: '手册总览',
    items: [{ label: '手册首页', href: '/' }],
  },
  {
    label: '一 · 合作说明',
    items: [{ label: '1. 合作方式与路线选择', href: '/collaboration' }],
  },
  {
    label: '二 · 快速上手',
    items: [{ label: '2. 10 分钟快速上手', href: '/quickstart' }],
  },
  {
    label: '三 · 开发与上线',
    items: [
      { label: '3. 领域智能体开发指南', href: '/guide' },
      { label: '4. 测试、自检与上线', href: '/testing' },
    ],
  },
  {
    label: '四 · 参考与附录',
    items: [
      { label: '5. 能力包文件格式参考', href: '/reference/package' },
      { label: '6. 独立运行时 ACP 参考', href: '/reference/acp' },
      { label: '7. 源码、署名与安全约定', href: '/compliance' },
      { label: '附录 A · 上线前核对单', href: '/acceptance' },
      { label: '附录 B · 交付模板下载', href: '/delivery' },
    ],
  },
];

function normalizePath(path: string): string {
  if (!path || path === '/') return '/';
  return path.replace(/\/+$/, '') || '/';
}

export function SiteShell({
  children,
  toc = [],
}: {
  children: React.ReactNode;
  toc?: { id: string; label: string }[];
}) {
  const pathname = normalizePath(usePathname() ?? '/');
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand">
            <span className="brand-mark">R</span>
            <span>ReasLab 领域智能体开发手册</span>
          </Link>
          <span className="version-pill">v0.2</span>
          <nav className="header-links" aria-label="顶部导航">
            <Link href="/collaboration">合作说明</Link>
            <Link href="/quickstart">快速上手</Link>
            <Link href="/delivery">模板下载</Link>
            <a
              href="https://github.com/TraFifholz/Reaslab-Agent-Develop-Guide"
              target="_blank"
              rel="noreferrer"
            >
              GitHub ↗
            </a>
          </nav>
          <button
            className="mobile-trigger"
            onClick={() => setOpen(!open)}
            aria-label="打开文档导航"
            aria-expanded={open}
          >
            ☰
          </button>
        </div>
      </header>
      <div className="shell">
        <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="手册目录">
          {navGroups.map((group) => (
            <div key={group.label} className="sidebar-group">
              <div className="sidebar-label">{group.label}</div>
              <nav aria-label={group.label}>
                {group.items.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href === '/reference/package' && pathname === '/guide/codex') ||
                    (item.href === '/reference/acp' && pathname === '/guide/acp');
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`nav-link ${active ? 'active' : ''}`}
                    >
                      <span className="nav-dot" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </aside>
        <main className="doc-main">{children}</main>
        <aside className="toc" aria-label="本页目录">
          <div className="toc-title">本页目录</div>
          {toc.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.label}
            </a>
          ))}
          <div className="toc-note">
            ReasLab 领域智能体开发与合作手册 v0.2（2026-12）。合作方主开发，北大 ReasLab 团队负责复测与上线，显式标注合作署名。
          </div>
        </aside>
      </div>
    </>
  );
}

export function PageFooter() {
  return (
    <footer className="footer">
      <span>ReasLab · 领域智能体开发与合作手册</span>
      <span>v0.2 · 2026-12</span>
    </footer>
  );
}
