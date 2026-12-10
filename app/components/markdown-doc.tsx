import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import React from 'react';
import { CodeBlock } from './code-block';
import { PageFooter, SiteShell } from './site-shell';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const mdRouteMap: Record<string, string> = {
  'README.md': '/',
  '01-collaboration.md': '/collaboration',
  '02-quickstart.md': '/quickstart',
  '03-building-domain-agent.md': '/guide',
  '04-testing-and-release.md': '/testing',
  '05-package-reference.md': '/reference/package',
  '06-acp-reference.md': '/reference/acp',
  '07-source-and-compliance.md': '/compliance',
  'ACCEPTANCE-CHECKLIST.md': '/acceptance',
  'templates/README.md': '/delivery',
};

export type ChapterNavLink = {
  label: string;
  href: string;
};

type Block =
  | { type: 'h1'; text: string }
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; id: string; text: string }
  | { type: 'h4'; id: string; text: string }
  | { type: 'p'; text: string }
  | { type: 'blockquote'; lines: string[] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'ul'; items: string[]; checklist: boolean }
  | { type: 'ol'; items: string[] }
  | { type: 'hr' };

function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^\w\u4e00-\u9fff\-\s]/g, '')
    .replace(/\s+/g, '-');
}

function resolveHref(rawHref: string): { href: string; external: boolean; download: boolean } {
  if (/^https?:\/\//.test(rawHref)) {
    return { href: rawHref, external: true, download: false };
  }
  const [rawPath, rawAnchor] = rawHref.split('#');
  const cleanPath = rawPath.replace(/^\.\//, '');
  if (cleanPath in mdRouteMap) {
    const mapped = mdRouteMap[cleanPath];
    return {
      href: rawAnchor ? `${mapped}#${rawAnchor}` : mapped,
      external: false,
      download: false,
    };
  }
  if (cleanPath.startsWith('templates/')) {
    if (cleanPath.endsWith('/')) {
      return { href: '/delivery#templates', external: false, download: false };
    }
    return {
      href: `${basePath}/spec/${cleanPath}`,
      external: true,
      download: true,
    };
  }
  return {
    href: rawAnchor ? `#${rawAnchor}` : rawHref,
    external: false,
    download: false,
  };
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRe = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('[')) {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (m) {
        const [, label, rawHref] = m;
        const { href, external, download } = resolveHref(rawHref);
        const labelNodes = renderInline(label, `${keyPrefix}-l${idx}`);
        if (external) {
          nodes.push(
            <a
              key={`${keyPrefix}-${idx}`}
              href={href}
              className="md-link"
              download={download || undefined}
              target={download ? undefined : '_blank'}
              rel={download ? undefined : 'noreferrer'}
            >
              {labelNodes}
            </a>,
          );
        } else {
          nodes.push(
            <Link key={`${keyPrefix}-${idx}`} href={href} className="md-link">
              {labelNodes}
            </Link>,
          );
        }
      }
    } else if (token.startsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-${idx}`}>
          {renderInline(token.slice(2, -2), `${keyPrefix}-b${idx}`)}
        </strong>,
      );
    } else if (token.startsWith('`')) {
      const codeText = token.slice(1, -1);
      if (codeText === '[机械检查]') {
        nodes.push(
          <span key={`${keyPrefix}-${idx}`} className="status-tag">
            机械检查
          </span>,
        );
      } else if (codeText === '[效果验证]') {
        nodes.push(
          <span key={`${keyPrefix}-${idx}`} className="status-tag optional">
            效果验证
          </span>,
        );
      } else {
        nodes.push(
          <code key={`${keyPrefix}-${idx}`} className="inline">
            {codeText}
          </code>,
        );
      }
    }
    lastIndex = match.index + token.length;
    idx += 1;
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function parseMarkdown(source: string): { blocks: Block[]; toc: { id: string; label: string }[] } {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  const toc: { id: string; label: string }[] = [];

  let i = 0;
  // Skip top markdown breadcrumb line (rendered cleanly by component)
  if (lines[0]?.startsWith('[手册首页]')) {
    i = 1;
    while (i < lines.length && lines[i].trim() === '') i += 1;
  }

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Skip bottom markdown plain navigation line (rendered cleanly by footer nav)
    if (trimmed.startsWith('**导航**：')) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Fenced code block (supports top-level or indented inside list continuation)
    const fenceMatch = /^\s*```([^\s`]*)\s*$/.exec(line);
    if (fenceMatch) {
      const lang = fenceMatch[1] || 'text';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      const id = slugify(text);
      if (level === 1) {
        blocks.push({ type: 'h1', text });
      } else if (level === 2) {
        blocks.push({ type: 'h2', id, text });
        if (text !== '相关主题') {
          toc.push({ id, label: text });
        }
      } else if (level === 3) {
        blocks.push({ type: 'h3', id, text });
      } else {
        blocks.push({ type: 'h4', id, text });
      }
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'blockquote', lines: quoteLines });
      continue;
    }

    // GFM Table
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
    ) {
      const headers = splitTableRow(lines[i]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Unordered list / checklist
    if (/^-\s+/.test(trimmed)) {
      const items: string[] = [];
      let isChecklist = false;
      while (i < lines.length && /^-\s+/.test(lines[i].trim())) {
        let itemText = lines[i].trim().replace(/^-\s+/, '');
        if (/^\[[ xX]\]\s+/.test(itemText)) {
          isChecklist = true;
          itemText = itemText.replace(/^\[[ xX]\]\s+/, '');
        }
        i += 1;
        while (
          i < lines.length &&
          lines[i].startsWith('  ') &&
          !/^\s*```/.test(lines[i]) &&
          !/^\s*-\s+/.test(lines[i])
        ) {
          itemText += ` ${lines[i].trim()}`;
          i += 1;
        }
        items.push(itemText);
      }
      blocks.push({ type: 'ul', items, checklist: isChecklist });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        let itemText = lines[i].trim().replace(/^\d+\.\s+/, '');
        i += 1;
        while (
          i < lines.length &&
          lines[i].startsWith('   ') &&
          !/^\s*```/.test(lines[i]) &&
          !/^\s*\d+\.\s+/.test(lines[i])
        ) {
          itemText += ` ${lines[i].trim()}`;
          i += 1;
        }
        items.push(itemText);
        // If an indented code block immediately follows an ordered item, stop list so code renders cleanly
        if (i < lines.length && /^\s*```/.test(lines[i])) {
          break;
        }
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^\s*```/.test(lines[i]) &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('|') &&
      !/^-\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('**导航**：')
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'p', text: paraLines.join(' ') });
    } else {
      i += 1;
    }
  }

  return { blocks, toc };
}

export function MarkdownDocPage({
  specFile,
  sectionLabel,
  chapterLabel,
  prev,
  next,
}: {
  specFile: string;
  sectionLabel: string;
  chapterLabel: string;
  prev?: ChapterNavLink;
  next?: ChapterNavLink;
}) {
  const fullPath = path.join(process.cwd(), 'spec', specFile);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const { blocks, toc } = parseMarkdown(raw);

  // Strip consecutive trailing hr before footer
  while (blocks.length > 0 && blocks[blocks.length - 1].type === 'hr') {
    blocks.pop();
  }

  return (
    <SiteShell toc={toc}>
      <article className="doc-inner content md-article">
        <nav className="breadcrumb" aria-label="当前位置">
          <Link href="/">手册首页</Link>
          <span>/</span>
          <span>{sectionLabel}</span>
          <span>/</span>
          <span className="breadcrumb-current">{chapterLabel}</span>
        </nav>

        {blocks.map((block, index) => {
          const key = `b-${index}`;
          switch (block.type) {
            case 'h1':
              return <h1 key={key}>{block.text}</h1>;
            case 'h2':
              return (
                <h2 key={key} id={block.id} className="md-h2">
                  {renderInline(block.text, key)}
                </h2>
              );
            case 'h3':
              return (
                <h3 key={key} id={block.id} className="md-h3">
                  {renderInline(block.text, key)}
                </h3>
              );
            case 'h4':
              return (
                <h4 key={key} id={block.id} className="md-h4">
                  {renderInline(block.text, key)}
                </h4>
              );
            case 'p':
              return <p key={key}>{renderInline(block.text, key)}</p>;
            case 'blockquote':
              return (
                <div key={key} className="callout">
                  {block.lines
                    .filter((l) => l.trim() !== '')
                    .map((line, li) => (
                      <p key={`${key}-q-${li}`}>{renderInline(line, `${key}-q-${li}`)}</p>
                    ))}
                </div>
              );
            case 'code':
              if (block.lang === 'text') {
                return (
                  <div key={key} className="file-tree">
                    {block.code}
                  </div>
                );
              }
              return (
                <CodeBlock key={key} label={block.lang}>
                  {block.code}
                </CodeBlock>
              );
            case 'table':
              return (
                <div key={key} className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        {block.headers.map((header, hi) => (
                          <th key={`${key}-h-${hi}`}>
                            {renderInline(header, `${key}-h-${hi}`)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, ri) => (
                        <tr key={`${key}-r-${ri}`}>
                          {row.map((cell, ci) => (
                            <td key={`${key}-c-${ri}-${ci}`}>
                              {renderInline(cell, `${key}-c-${ri}-${ci}`)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            case 'ul':
              return (
                <ul key={key} className={block.checklist ? 'checklist' : undefined}>
                  {block.items.map((item, ii) => (
                    <li key={`${key}-li-${ii}`}>
                      {renderInline(item, `${key}-li-${ii}`)}
                    </li>
                  ))}
                </ul>
              );
            case 'ol':
              return (
                <ol key={key}>
                  {block.items.map((item, ii) => (
                    <li key={`${key}-ol-${ii}`}>
                      {renderInline(item, `${key}-ol-${ii}`)}
                    </li>
                  ))}
                </ol>
              );
            case 'hr':
              return <hr key={key} className="md-hr" />;
            default:
              return null;
          }
        })}

        <nav className="chapter-nav" aria-label="章节跳转">
          {prev ? (
            <Link href={prev.href} className="chapter-nav-card">
              <span className="chapter-nav-dir">← 上一章</span>
              <span className="chapter-nav-title">{prev.label}</span>
            </Link>
          ) : (
            <div />
          )}
          {next ? (
            <Link href={next.href} className="chapter-nav-card next">
              <span className="chapter-nav-dir">下一章 →</span>
              <span className="chapter-nav-title">{next.label}</span>
            </Link>
          ) : (
            <div />
          )}
        </nav>

        <div className="raw-spec-link">
          <a href={`${basePath}/spec/${specFile}`} download>
            下载本页 Markdown 原文（{specFile}） ↓
          </a>
        </div>

        <PageFooter />
      </article>
    </SiteShell>
  );
}
