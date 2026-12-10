import type { Metadata } from 'next';
import './globals.css';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  'https://trafifholz.github.io/Reaslab-Agent-Develop-Guide/';
const metadataBase = new URL(siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`);

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: 'ReasLab 领域智能体开发与合作手册',
    template: '%s · ReasLab 领域智能体开发手册',
  },
  description:
    '面向合作单位与开发者的 ReasLab 领域智能体开发与合作手册：覆盖合作方式、10 分钟快速上手、能力包与 MCP 封装、ACP 协议参考与上线复测。',
  openGraph: {
    title: 'ReasLab 领域智能体开发与合作手册',
    description: '合作单位主开发，北大 ReasLab 团队负责复测与上线运维',
    type: 'website',
    locale: 'zh_CN',
    images: [{ url: new URL('og.png', metadataBase).toString(), width: 1200, height: 630 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
