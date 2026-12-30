import { supabase, isSupabaseConfigured } from './supabase';

/**
 * Visitor counting without cookies or browser storage (migration 009).
 * The browser sends only the page path and language. The database makes an anonymous id from
 * (a secret salt that changes every day + IP + browser name) and keeps only that hash, so:
 *  - nothing is stored on the visitor's device and no IP address is saved
 *  - the same person is one visitor per day, whatever the number of pages or refreshes
 *  - bots (by user-agent), automated browsers and logged-in admins are not counted
 * A view is counted only once the page has been visible for a few seconds, so prerendered pages,
 * link previews and instant bounces don't count.
 */
const MIN_VISIBLE_MS = 3000;
let pending: { timer: ReturnType<typeof setTimeout> | null; cancel: () => void } | null = null;

function trackingAllowed(): boolean {
  if (!isSupabaseConfigured) return false;
  if (typeof navigator === 'undefined' || typeof document === 'undefined') return false;
  if (navigator.doNotTrack === '1' || (navigator as any).globalPrivacyControl === true) return false; // "Do Not Track" / GPC
  if ((navigator as any).webdriver) return false; // automated browsers / many bots
  return true;
}

// the old version kept a random id in localStorage; remove it from returning visitors' browsers
try {
  if (typeof localStorage !== 'undefined') localStorage.removeItem('albayan_vid');
} catch {}

/** Report one page view once the page has been visible for a few seconds. Never throws. */
export function trackPageView(path: string, language: string): void {
  pending?.cancel();
  pending = null;
  if (!trackingAllowed()) return;
  const clean = path.split('?')[0].split('#')[0] || '/';
  if (/^\/(bn\/|ar\/|en\/)?admin/.test(clean)) return;

  let visibleFor = 0;
  let since = document.visibilityState === 'visible' ? Date.now() : 0;
  const state = { timer: null as ReturnType<typeof setTimeout> | null, cancel: () => {} };

  const send = () => {
    state.cancel();
    supabase
      .rpc('track_visit', { p_path: clean, p_language: language })
      .then(({ error }) => {
        if (error) console.debug('track_visit failed (is migration 009 applied?)', error.message);
      });
  };
  const schedule = () => {
    if (state.timer) clearTimeout(state.timer);
    state.timer = setTimeout(send, Math.max(0, MIN_VISIBLE_MS - visibleFor));
  };
  const onVisibility = () => {
    if (document.visibilityState === 'visible') {
      since = Date.now();
      schedule();
    } else {
      if (since) visibleFor += Date.now() - since;
      since = 0;
      if (state.timer) clearTimeout(state.timer);
      state.timer = null;
    }
  };
  state.cancel = () => {
    if (state.timer) clearTimeout(state.timer);
    state.timer = null;
    document.removeEventListener('visibilitychange', onVisibility);
  };
  document.addEventListener('visibilitychange', onVisibility);
  if (since) schedule();
  pending = state;
}

/** Bar height as % of the LARGEST value in the series (tiny non-zero values stay visible). */
export function barHeightPct(value: number, max: number): number {
  if (!max || value <= 0) return 0;
  return Math.max(4, Math.round((value / max) * 100));
}

/** Week-over-week change in %. null when there is no previous data to compare with. */
export function pctChange(current: number, previous: number): number | null {
  if (!previous || previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function formatChange(pct: number | null): string {
  if (pct === null) return 'no previous week';
  return `${pct > 0 ? '+' : ''}${pct}% vs last week`;
}
