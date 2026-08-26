import Link from 'next/link';
import { SiteShell } from './components/site-shell';

export default function NotFound(){return <SiteShell><div className="doc-inner content"><p className="eyebrow">404 · Not Found</p><h1>这页还不存在</h1><p className="lead">RA API Reference 和 SDK 示例将在后续版本加入。目前请从接入规范概览开始。</p><div className="hero-actions"><Link href="/" className="button primary">返回概览</Link></div></div></SiteShell>}
