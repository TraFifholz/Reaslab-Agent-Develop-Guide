'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const nav = [
  { label: '概览与路线选择', href: '/' },
  { label: 'Codex Agent → RA', href: '/guide/codex' },
  { label: '其他 Agent → ACP', href: '/guide/acp' },
  { label: '交付包与模板', href: '/delivery' },
  { label: '验收清单', href: '/acceptance' },
];

export function SiteShell({ children, toc = [] }: { children: React.ReactNode; toc?: { id: string; label: string }[] }) {
  const pathname = usePathname(); const [open, setOpen] = useState(false);
  return <>
    <header className="site-header"><div className="header-inner">
      <Link href="/" className="brand"><span className="brand-mark">R</span><span>ReasLab Agent Developer Guide</span></Link>
      <span className="version-pill">SPEC v0.1</span>
      <nav className="header-links" aria-label="顶部导航"><Link href="/delivery">模板</Link><a href="https://github.com/TraFifholz/Reaslab-Agent-Develop-Guide" target="_blank" rel="noreferrer">GitHub ↗</a></nav>
      <button className="mobile-trigger" onClick={() => setOpen(!open)} aria-label="打开文档导航" aria-expanded={open}>☰</button>
    </div></header>
    <div className="shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-label">接入规范</div>
        <nav aria-label="文档导航">{nav.map((item) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`nav-link ${pathname === item.href ? 'active' : ''}`}><span className="nav-dot" />{item.label}</Link>)}</nav>
        <div className="sidebar-label">未来内容</div>
        <span className="nav-link disabled"><span className="nav-dot" />RA API Reference <span className="coming">Later</span></span>
        <span className="nav-link disabled"><span className="nav-dot" />SDK 与示例 <span className="coming">Later</span></span>
      </aside>
      <main className="doc-main">{children}</main>
      <aside className="toc" aria-label="本页目录"><div className="toc-title">本页目录</div>{toc.map((item) => <a key={item.id} href={`#${item.id}`}>{item.label}</a>)}<div className="toc-note">当前为 v0.1 评审基线。BASELINE、OPTIONAL 与 RESERVED 具有不同约束等级。</div></aside>
    </div>
  </>;
}

export function PageFooter() { return <footer className="footer"><span>ReasLab · External Agent Integration</span><span>Baseline 2026-08-26</span></footer>; }
