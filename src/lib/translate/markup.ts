/**
 * Markdown <-> HTML helpers used around machine translation.
 * Goals: keep the article structure (## headings, > quotes, - lists, **bold**, *italic*) intact and
 * never let a translator touch Arabic runs (Quran verses, hadith text, ﷺ) when the source is not Arabic.
 */

const ARABIC_CHARS = '\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF';
/** a run of Arabic-script words (joined by spaces / Arabic punctuation) */
export const ARABIC_RUN_RE = new RegExp(
  `[${ARABIC_CHARS}]+(?:[\\s\\u060C\\u061B\\u061F]+[${ARABIC_CHARS}]+)*`,
  'g'
);

export function arabicRuns(text: string): string[] {
  return text.match(ARABIC_RUN_RE) || [];
}

/** leading markdown markers of a line: "## ", "> ", "- ", "1. " (possibly stacked) */
const LINE_PREFIX_RE = /^(?:\s*(?:#{1,6}\s+|>\s?|[-+]\s+|\d{1,3}[.)]\s+))+/;

export function splitLine(line: string): { prefix: string; body: string } {
  const m = line.match(LINE_PREFIX_RE);
  const prefix = m ? m[0] : '';
  return { prefix, body: line.slice(prefix.length) };
}

export function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/** one markdown line body -> small HTML fragment (format=html for the translation API) */
export function mdToHtml(body: string, protectArabic: boolean): string {
  let h = body.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
  if (protectArabic) h = h.replace(ARABIC_RUN_RE, (m) => `<span class="notranslate" translate="no">${m}</span>`);
  return h;
}

/** translated HTML fragment -> markdown line body */
export function htmlToMd(html: string): string {
  const s = html
    .replace(/<\/?span[^>]*>/gi, '')
    .replace(/<b>(\s*)/gi, '$1**')
    .replace(/(\s*)<\/b>/gi, '**$1')
    .replace(/<i>(\s*)/gi, '$1*')
    .replace(/(\s*)<\/i>/gi, '*$1')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(s).replace(/[ \t]{2,}/g, ' ').trim();
}

/** structure signature of a text: per line -> blank | marker prefix */
export function lineShape(text: string): string[] {
  return text.split('\n').map((l) => (l.trim() === '' ? '' : splitLine(l).prefix.replace(/\s+/g, ' ').trim() || '·'));
}

export function sameShape(a: string, b: string): boolean {
  const x = lineShape(a);
  const y = lineShape(b);
  return x.length === y.length && x.every((v, i) => v === y[i]);
}

/** every Arabic run of `reference` still present, unchanged, in `candidate` */
export function keepsArabic(reference: string, candidate: string): boolean {
  return arabicRuns(reference).every((run) => candidate.includes(run));
}

/** Split text into chunks (<= maxChars) at blank lines, returning [start,end) line ranges. */
export function chunkRanges(lines: string[], maxChars: number): [number, number][] {
  const ranges: [number, number][] = [];
  let start = 0;
  let size = 0;
  for (let i = 0; i < lines.length; i++) {
    size += lines[i].length + 1;
    const atBreak = lines[i].trim() === '';
    if (size >= maxChars && atBreak) {
      ranges.push([start, i + 1]);
      start = i + 1;
      size = 0;
    } else if (size >= maxChars * 1.6) {
      // very long block without blank lines: cut anyway
      ranges.push([start, i + 1]);
      start = i + 1;
      size = 0;
    }
  }
  if (start < lines.length) ranges.push([start, lines.length]);
  return ranges;
}
