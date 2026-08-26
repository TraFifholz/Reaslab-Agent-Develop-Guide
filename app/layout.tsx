import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://reaslab-agent-developer-guide.ateliarfifholz.chatgpt.site/'),
  title: { default: 'ReasLab Agent Developer Guide', template: '%s · ReasLab Agent Guide' },
  description: '面向外部开发者的 ReasLab Agent 接入规范：Codex Agent 经 RA 接入，或其他 Agent 通过 ACP 接入。',
  openGraph: {
    title: 'ReasLab Agent Developer Guide',
    description: 'External Agent Integration Specification',
    type: 'website', locale: 'zh_CN',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
