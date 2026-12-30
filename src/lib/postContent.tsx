import React from 'react';

/**
 * Safe renderer for post content written in the editor (no dangerouslySetInnerHTML, no raw HTML).
 *
 * Supported syntax (what the editor toolbar inserts):
 *   **bold**   *italic*   <u>underline</u>   (may be nested, e.g. **bold *and italic***)
 *   # / ## / ### / #### headings,  > quote,  - list item,  1. numbered item
 */

type Pattern = {
  re: RegExp;
  render: (children: React.ReactNode[], key: string) => React.ReactNode;
};

const PATTERNS: Pattern[] = [
  {
    re: /\*\*([\s\S]+?)\*\*(?!\*)/,
    render: (c, k) => (
      <strong key={k} className="font-bold text-stone-900">
        {c}
      </strong>
    ),
  },
  {
    re: /<u>([\s\S]+?)<\/u>/,
    render: (c, k) => (
      <u key={k} className="underline underline-offset-4">
        {c}
      </u>
    ),
  },
  {
    re: /\*([\s\S]+?)\*/,
    render: (c, k) => (
      <em key={k} className="italic text-stone-800">
        {c}
      </em>
    ),
  },
];

export function renderInline(raw: string, keyPrefix = 'i'): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let rest = raw;
  let n = 0;

  while (rest) {
    let best: { p: Pattern; m: RegExpExecArray } | null = null;
    for (const p of PATTERNS) {
      const m = p.re.exec(rest);
      if (m && (!best || m.index < best.m.index)) best = { p, m };
    }
    if (!best) {
      out.push(rest);
      break;
    }
    if (best.m.index > 0) out.push(rest.slice(0, best.m.index));
    const key = `${keyPrefix}-${n++}`;
    out.push(best.p.render(renderInline(best.m[1], key), key));
    rest = rest.slice(best.m.index + best.m[0].length);
  }
  return out;
}

type Kind = 'text' | 'quote' | 'list' | 'olist';

export function renderPostContent(content: string): React.ReactNode[] {
  const blocks: React.ReactNode[] = [];
  let k = 0;

  for (const para of content.split(/\n\s*\n/)) {
    let kind: Kind = 'text';
    let lines: string[] = [];

    const flush = () => {
      if (lines.length === 0) return;
      const key = `b${k++}`;
      if (kind === 'quote') {
        blocks.push(
          <blockquote
            key={key}
            className="p-6 my-6 bg-stone-100/70 border-l-3 border-emerald-900 text-stone-900 italic font-editorial rounded-xs space-y-2 shadow-2xs"
          >
            <div dir="auto" className="whitespace-pre-line">{renderInline(lines.join('\n'), key)}</div>
          </blockquote>
        );
      } else if (kind === 'list') {
        blocks.push(
          <ul key={key} className="list-disc ps-6 space-y-1">
            {lines.map((l, i) => (
              <li key={i} dir="auto">{renderInline(l, `${key}-${i}`)}</li>
            ))}
          </ul>
        );
      } else if (kind === 'olist') {
        blocks.push(
          <ol key={key} className="list-decimal ps-6 space-y-1">
            {lines.map((l, i) => (
              <li key={i} dir="auto">{renderInline(l, `${key}-${i}`)}</li>
            ))}
          </ol>
        );
      } else if (lines.join('').trim().length > 0) {
        blocks.push(
          <p key={key} dir="auto" className="leading-relaxed whitespace-pre-line">
            {renderInline(lines.join('\n'), key)}
          </p>
        );
      }
      lines = [];
    };

    const add = (next: Kind, text: string) => {
      if (next !== kind) {
        flush();
        kind = next;
      }
      lines.push(text);
    };

    for (const line of para.split('\n')) {
      const h = /^(#{1,4})\s+(.*)$/.exec(line);
      if (h) {
        flush();
        kind = 'text';
        const key = `b${k++}`;
        const inner = renderInline(h[2], key);
        if (h[1].length <= 2) {
          blocks.push(<h2 key={key} className="font-editorial text-3xl font-bold text-stone-900 pt-6 pb-1">{inner}</h2>);
        } else if (h[1].length === 3) {
          blocks.push(<h3 key={key} className="font-editorial text-2xl font-bold text-stone-900 pt-4 pb-1">{inner}</h3>);
        } else {
          blocks.push(<h4 key={key} className="font-editorial text-xl font-bold text-stone-900 pt-3 pb-1">{inner}</h4>);
        }
      } else if (/^>\s?/.test(line)) {
        add('quote', line.replace(/^>\s?/, ''));
      } else if (/^[-*•]\s+/.test(line)) {
        add('list', line.replace(/^[-*•]\s+/, ''));
      } else if (/^\d{1,3}[.)]\s+/.test(line)) {
        add('olist', line.replace(/^\d{1,3}[.)]\s+/, ''));
      } else {
        add('text', line);
      }
    }
    flush();
  }
  return blocks;
}
