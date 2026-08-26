import type { Metadata } from 'next';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://reaslab-agent-developer-guide.ateliarfifholz.chatgpt.site/';
const metadataBase = new URL(siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`);

export const metadata: Metadata = {
  metadataBase,
  title: { default: 'ReasLab Agent Developer Guide', template: '%s · ReasLab Agent Guide' },
  description: '面向外部开发者的 ReasLab Agent 接入规范：Codex Agent 经 RA 接入，或其他 Agent 通过 ACP 接入。',
  openGraph: {
    title: 'ReasLab Agent Developer Guide',
    description: 'External Agent Integration Specification',
    type: 'website', locale: 'zh_CN',
    images: [{ url: new URL('og.png', metadataBase).toString(), width: 1200, height: 630 }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
