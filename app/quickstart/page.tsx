import type { Metadata } from 'next';
import { MarkdownDocPage } from '../components/markdown-doc';

export const metadata: Metadata = { title: '第 2 章 10 分钟快速上手' };

export default function QuickstartPage() {
  return (
    <MarkdownDocPage
      specFile="02-quickstart.md"
      sectionLabel="第二部分 · 快速上手"
      chapterLabel="第 2 章 10 分钟快速上手"
      prev={{ label: '第 1 章 合作方式与路线选择', href: '/collaboration' }}
      next={{ label: '第 3 章 领域智能体开发指南', href: '/guide' }}
    />
  );
}
