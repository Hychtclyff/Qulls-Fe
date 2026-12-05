'use client';

import { useState, type ReactNode } from 'react';

interface ArticleRendererProps {
  content: string;
  className?: string;
}

function encodeMermaidToBase64Url(code: string): string {
  const bytes = new TextEncoder().encode(code.trim());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function MermaidDiagramBlock({ code }: { code: string }) {
  const [failed, setFailed] = useState(false);
  const encoded = encodeMermaidToBase64Url(code);
  const svgUrl = `https://mermaid.ink/svg/${encoded}`;
  const pngUrl = `https://mermaid.ink/img/${encoded}?type=png`;

  if (failed) {
    return (
      <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100 dark:border-slate-700">
        <code>{code}</code>
      </pre>
    );
  }

  return (
    <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-3 py-1.5 dark:border-slate-800 dark:bg-slate-800/60">
        <span className="font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
          Flowchart / Diagram
        </span>
        <a
          href={pngUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[10px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          Buka Gambar (PNG)
        </a>
      </div>
      <div className="overflow-x-auto bg-white p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={svgUrl}
          alt="Flowchart diagram"
          onError={() => setFailed(true)}
          className="mx-auto max-h-96 w-auto max-w-full object-contain"
        />
      </div>
    </figure>
  );
}

function isBadgeUrl(url: string): boolean {
  return (
    url.includes('img.shields.io') ||
    url.includes('badgen.net') ||
    url.includes('shields.io/badge')
  );
}

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  // Match ![alt](url), `code`, **bold**, *italic*
  const pattern = /(!\[[^\]]*\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);
  let keyIdx = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('![')) {
      const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(token);
      if (imgMatch) {
        if (isBadgeUrl(imgMatch[2])) {
          tokens.push(
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={`badge-${keyIdx++}`}
              src={imgMatch[2]}
              alt={imgMatch[1] || 'Badge'}
              className="mr-1.5 inline-block h-5 w-auto rounded-sm align-middle"
            />,
          );
        } else {
          tokens.push(
            <span key={`img-${keyIdx++}`} className="my-3 block overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgMatch[2]}
                alt={imgMatch[1] || 'Article image'}
                className="max-h-72 w-full object-cover"
              />
              {imgMatch[1] && (
                <span className="block border-t border-slate-100 px-3 py-1.5 font-mono text-[10px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {imgMatch[1]}
                </span>
              )}
            </span>,
          );
        }
      }
    } else if (token.startsWith('`')) {
      tokens.push(
        <code
          key={`code-${keyIdx++}`}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-blue-700 dark:bg-slate-800 dark:text-blue-300"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('**')) {
      tokens.push(
        <strong key={`b-${keyIdx++}`} className="font-bold text-slate-900 dark:text-slate-100">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*')) {
      tokens.push(
        <em key={`i-${keyIdx++}`} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    }

    lastIndex = pattern.lastIndex;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

export const ArticleRenderer = ({ content, className = '' }: ArticleRendererProps) => {
  const lines = content.split('\n');
  const blocks: ReactNode[] = [];
  let idx = 0;

  while (idx < lines.length) {
    const line = lines[idx];
    const trimmed = line.trim();

    if (!trimmed) {
      idx += 1;
      continue;
    }

    // Fenced code block (convert ```mermaid into diagram image)
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim().toLowerCase();
      const codeLines: string[] = [];
      idx += 1;
      while (idx < lines.length && !lines[idx].trim().startsWith('```')) {
        codeLines.push(lines[idx]);
        idx += 1;
      }
      idx += 1;
      const codeText = codeLines.join('\n');
      if (lang === 'mermaid') {
        blocks.push(<MermaidDiagramBlock key={`mermaid-${idx}`} code={codeText} />);
      } else {
        blocks.push(
          <pre
            key={`pre-${idx}`}
            className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100 dark:border-slate-700"
          >
            <code>{codeText}</code>
          </pre>,
        );
      }
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push(
        <hr key={`hr-${idx}`} className="border-slate-100 dark:border-slate-800" />,
      );
      idx += 1;
      continue;
    }

    // Standalone image line (group consecutive shields.io/badge lines into a flex row)
    const standaloneImg = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(trimmed);
    if (standaloneImg) {
      if (isBadgeUrl(standaloneImg[2])) {
        const badgeItems: Array<{ alt: string; url: string }> = [];
        while (idx < lines.length) {
          const nextTrimmed = lines[idx].trim();
          const nextImg = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(nextTrimmed);
          if (nextImg && isBadgeUrl(nextImg[2])) {
            badgeItems.push({ alt: nextImg[1] || 'Badge', url: nextImg[2] });
            idx += 1;
          } else {
            break;
          }
        }
        blocks.push(
          <div key={`badges-${idx}`} className="flex flex-wrap items-center gap-1.5">
            {badgeItems.map((b, bIdx) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={`${b.url}-${bIdx}`}
                src={b.url}
                alt={b.alt}
                className="h-5 w-auto rounded-sm"
              />
            ))}
          </div>,
        );
        continue;
      }

      blocks.push(
        <figure
          key={`fig-${idx}`}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={standaloneImg[2]}
            alt={standaloneImg[1] || 'Project article image'}
            className="max-h-72 w-full object-cover"
          />
          {standaloneImg[1] && (
            <figcaption className="border-t border-slate-100 px-3 py-1.5 font-mono text-[10px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
              {standaloneImg[1]}
            </figcaption>
          )}
        </figure>,
      );
      idx += 1;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h4
          key={`h3-${idx}`}
          className="pt-1 text-sm font-bold text-slate-900 dark:text-slate-100"
        >
          {renderInlineFormatting(trimmed.slice(4))}
        </h4>,
      );
      idx += 1;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h3
          key={`h2-${idx}`}
          className="pt-1 text-base font-extrabold text-slate-900 dark:text-slate-100"
        >
          {renderInlineFormatting(trimmed.slice(3))}
        </h3>,
      );
      idx += 1;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2
          key={`h1-${idx}`}
          className="text-lg font-extrabold text-slate-900 dark:text-slate-100"
        >
          {renderInlineFormatting(trimmed.slice(2))}
        </h2>,
      );
      idx += 1;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={`quote-${idx}`}
          className="border-l-2 border-blue-500 bg-blue-50/50 py-1.5 pr-3 pl-3 text-xs italic text-slate-600 dark:bg-blue-950/30 dark:text-slate-300"
        >
          {renderInlineFormatting(trimmed.slice(2))}
        </blockquote>,
      );
      idx += 1;
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items: string[] = [];
      while (
        idx < lines.length &&
        (lines[idx].trim().startsWith('- ') || lines[idx].trim().startsWith('* '))
      ) {
        items.push(lines[idx].trim().slice(2));
        idx += 1;
      }
      blocks.push(
        <ul
          key={`ul-${idx}`}
          className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-300"
        >
          {items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    blocks.push(
      <p
        key={`p-${idx}`}
        className="text-xs leading-relaxed text-slate-600 dark:text-slate-300"
      >
        {renderInlineFormatting(trimmed)}
      </p>,
    );
    idx += 1;
  }

  return <div className={`space-y-3 ${className}`}>{blocks}</div>;
};
