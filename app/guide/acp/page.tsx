import type { Metadata } from 'next';
import { MarkdownDocPage } from '../../components/markdown-doc';

export const metadata: Metadata = { title: '第 6 章 独立运行时 ACP 协议参考' };

export default function LegacyAcpGuidePage() {
  return (
    <MarkdownDocPage
      specFile="06-acp-reference.md"
      sectionLabel="第四部分 · 参考手册"
      chapterLabel="第 6 章 独立运行时 ACP 协议参考"
      prev={{ label: '第 5 章 能力包文件格式参考', href: '/reference/package' }}
      next={{ label: '第 7 章 源码、署名与安全约定', href: '/compliance' }}
    />
  );
}
