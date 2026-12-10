import type { Metadata } from 'next';
import { MarkdownDocPage } from '../components/markdown-doc';

export const metadata: Metadata = { title: '第 7 章 源码、署名与安全约定' };

export default function CompliancePage() {
  return (
    <MarkdownDocPage
      specFile="07-source-and-compliance.md"
      sectionLabel="第四部分 · 参考手册"
      chapterLabel="第 7 章 源码、署名与安全约定"
      prev={{ label: '第 6 章 独立运行时 ACP 协议参考', href: '/reference/acp' }}
      next={{ label: '附录 A · 上线前核对单', href: '/acceptance' }}
    />
  );
}
