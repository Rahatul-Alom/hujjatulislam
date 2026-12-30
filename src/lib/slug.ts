/**
 * Automatic URL slugs.
 *
 * Strategy (readable + unique + stable):
 *  1. Base  = the ENGLISH title as an ASCII slug ("patience-in-islam").  English slugs give clean,
 *             shareable links; Bengali/Arabic slugs turn into long %-encoded URLs when pasted.
 *  2. If there is no English title, use  "post-<6 random chars>"  (never empty, never a raw id).
 *  3. Uniqueness: if the base is taken, append -2, -3 ... (then a random suffix as last resort).
 * An existing post keeps its slug when the field is left blank, so published links never change.
 */

/** "Café: Patience in Islam!" -> "cafe-patience-in-islam" (ASCII only, max `max` chars, cut at a word boundary). */
export function asciiSlug(input: string, max = 60): string {
  const base = (input || '')
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '') // strip accents
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '') // don't -> dont
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (base.length <= max) return base;
  const cut = base.slice(0, max);
  const lastDash = cut.lastIndexOf('-');
  return (lastDash > 20 ? cut.slice(0, lastDash) : cut).replace(/-+$/g, '');
}

export function randomSuffix(len = 6): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(len);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

/** Base slug for a post: English title first, otherwise "post-xxxxxx". */
export function autoSlugBase(translations: Record<string, any> | undefined): string {
  const fromEnglish = asciiSlug(String(translations?.en?.title || ''));
  return fromEnglish || `post-${randomSuffix(6)}`;
}

/** First free slug given the set of slugs already in use. */
export function pickUniqueSlug(base: string, taken: Set<string>): string {
  if (!taken.has(base)) return base;
  for (let i = 2; i <= 50; i++) {
    const candidate = `${base}-${i}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base}-${randomSuffix(5)}`;
}

/**
 * Link reference for a post (the part after "/post/"):
 *   "483920174652"                    — numeric id only (default, works for Bengali/Arabic posts)
 *   "483920174652/patience-in-islam"  — id + readable ASCII slug (nicer to read; the id is what resolves)
 * Auto-generated "post-xxxxxx" slugs and non-ASCII slugs are NOT appended (they only make URLs uglier).
 * Posts without a public_id (demo data / not migrated yet) fall back to the old slug link.
 */
export function postRef(post: { public_id?: number | string | null; slug: string }): string {
  if (post.public_id === null || post.public_id === undefined || post.public_id === '') return post.slug;
  const slug = post.slug || '';
  const readable = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !/^post-[a-z0-9]{6}$/.test(slug);
  return readable ? `${post.public_id}/${slug}` : String(post.public_id);
}

/** "#/post/..." hash for a post ref, each segment URL-encoded. */
export function postHash(ref: string): string {
  return '#/post/' + ref.split('/').map(encodeURIComponent).join('/');
}

/** URL path segment(s) for a post ref, each part encoded: "483920174652/patience-in-islam" */
export function postUrlPath(ref: string): string {
  return ref.split('/').map(encodeURIComponent).join('/');
}
