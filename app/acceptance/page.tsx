import type { Metadata } from 'next';
import { MarkdownDocPage } from '../components/markdown-doc';

export const metadata: Metadata = { title: '附录 A · 上线前核对单' };

export default function AcceptancePage() {
  return (
    <MarkdownDocPage
      specFile="ACCEPTANCE-CHECKLIST.md"
      sectionLabel="第四部分 · 附录"
      chapterLabel="附录 A · 上线前核对单"
      prev={{ label: '第 7 章 源码、署名与安全约定', href: '/compliance' }}
      next={{ label: '附录 B · 交付模板下载', href: '/delivery' }}
    />
  );
}
