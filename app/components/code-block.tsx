'use client';

import { useState } from 'react';

export function CodeBlock({ label, children }: { label: string; children: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(children);
    setCopied(true); setTimeout(() => setCopied(false), 1600);
  }
  return <div className="codeblock"><div className="codebar"><span>{label}</span><button className="copy-button" onClick={copy}>{copied ? 'copied' : 'copy'}</button></div><pre>{children}</pre></div>;
}
