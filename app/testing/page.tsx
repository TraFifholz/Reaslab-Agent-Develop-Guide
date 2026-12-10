import type { Metadata } from 'next';
import { MarkdownDocPage } from '../components/markdown-doc';

export const metadata: Metadata = { title: '第 4 章 测试、联合复测与上线' };

export default function TestingPage() {
  return (
    <MarkdownDocPage
      specFile="04-testing-and-release.md"
      sectionLabel="第三部分 · 开发与上线"
      chapterLabel="第 4 章 测试、联合复测与上线"
      prev={{ label: '第 3 章 领域智能体开发指南', href: '/guide' }}
      next={{ label: '第 5 章 能力包文件格式参考', href: '/reference/package' }}
    />
  );
}
