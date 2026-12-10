import type { Metadata } from 'next';
import { MarkdownDocPage } from '../../components/markdown-doc';

export const metadata: Metadata = { title: '第 5 章 能力包文件格式参考' };

export default function PackageReferencePage() {
  return (
    <MarkdownDocPage
      specFile="05-package-reference.md"
      sectionLabel="第四部分 · 参考手册"
      chapterLabel="第 5 章 能力包文件格式参考"
      prev={{ label: '第 4 章 测试、联合复测与上线', href: '/testing' }}
      next={{ label: '第 6 章 独立运行时 ACP 协议参考', href: '/reference/acp' }}
    />
  );
}
