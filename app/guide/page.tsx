import type { Metadata } from 'next';
import { MarkdownDocPage } from '../components/markdown-doc';

export const metadata: Metadata = { title: '第 3 章 领域智能体开发指南' };

export default function GuidePage() {
  return (
    <MarkdownDocPage
      specFile="03-building-domain-agent.md"
      sectionLabel="第三部分 · 开发与上线"
      chapterLabel="第 3 章 领域智能体开发指南"
      prev={{ label: '第 2 章 10 分钟快速上手', href: '/quickstart' }}
      next={{ label: '第 4 章 测试、联合复测与上线', href: '/testing' }}
    />
  );
}
