import type { Metadata } from 'next';
import { MarkdownDocPage } from '../components/markdown-doc';

export const metadata: Metadata = { title: '第 1 章 合作方式与路线选择' };

export default function CollaborationPage() {
  return (
    <MarkdownDocPage
      specFile="01-collaboration.md"
      sectionLabel="第一部分 · 合作说明"
      chapterLabel="第 1 章 合作方式与路线选择"
      prev={{ label: '手册首页', href: '/' }}
      next={{ label: '第 2 章 10 分钟快速上手', href: '/quickstart' }}
    />
  );
}
