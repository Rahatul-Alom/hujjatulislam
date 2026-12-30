import { createClient } from '@supabase/supabase-js';

// SECURITY: the URL / key can only be overridden from localStorage in local development.
// In production a stored override would let anyone who can run JS on the page (XSS) or who
// tricks an admin into pasting a value silently re-point the whole app to an attacker's backend.
const IS_DEV = process.env.NODE_ENV === 'development';
const ALLOW_LOCAL_OVERRIDE = IS_DEV;

function readOverride(...keys: string[]): string | null {
  if (!ALLOW_LOCAL_OVERRIDE || typeof window === 'undefined') return null;
  try {
    for (const k of keys) {
      const v = localStorage.getItem(k);
      if (v && v.trim() && !v.includes('placeholder')) return v.trim();
    }
  } catch {
    /* storage blocked (private mode) */
  }
  return null;
}

function getSupabaseUrl(): string {
  return (
    readOverride('VITE_SUPABASE_URL', 'supabase_url') ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    'https://demo-placeholder.supabase.co'
  );
}

function getSupabaseAnonKey(): string {
  return (
    readOverride('VITE_SUPABASE_PUBLISHABLE_KEY', 'supabase_anon_key') ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    'demo-anon-key-placeholder'
  );
}

const supabaseUrl = getSupabaseUrl();
const supabaseAnonKey = getSupabaseAnonKey();

/** the public (publishable) key — safe in the browser; used for Auth settings lookups */
export { supabaseAnonKey };

export const supabaseProjectUrl = supabaseUrl;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('demo-placeholder') &&
  !supabaseAnonKey.includes('demo-anon-key-placeholder')
);

/**
 * Demo mode (in-memory sample data, fake "admin" login) is ONLY available when Supabase is not
 * configured AND we are running a dev server (or NEXT_PUBLIC_ENABLE_DEMO=true was set on purpose).
 * Previously a production build with a missing env var silently turned every visitor into an "admin".
 */
export const isDemoMode =
  !isSupabaseConfigured &&
  (IS_DEV || process.env.NEXT_PUBLIC_ENABLE_DEMO === 'true');

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Server rendering (SEO pages) must never touch browser storage or try to refresh sessions
    persistSession: typeof window !== 'undefined',
    autoRefreshToken: typeof window !== 'undefined',
    detectSessionInUrl: typeof window !== 'undefined',
  },
});

export const canEditConnectionInBrowser = ALLOW_LOCAL_OVERRIDE;

export function saveSupabaseConfig(url: string, anonKey: string): void {
  if (ALLOW_LOCAL_OVERRIDE && typeof window !== 'undefined') {
    localStorage.setItem('VITE_SUPABASE_URL', url.trim());
    localStorage.setItem('VITE_SUPABASE_PUBLISHABLE_KEY', anonKey.trim());
    window.location.reload();
  }
}

export function clearSupabaseConfig(): void {
  if (ALLOW_LOCAL_OVERRIDE && typeof window !== 'undefined') {
    localStorage.removeItem('VITE_SUPABASE_URL');
    localStorage.removeItem('VITE_SUPABASE_PUBLISHABLE_KEY');
    localStorage.removeItem('supabase_url');
    localStorage.removeItem('supabase_anon_key');
    window.location.reload();
  }
}

export interface ConnectionTestResult {
  connected: boolean;
  latencyMs?: number;
  postCount?: number;
  categoryCount?: number;
  url: string;
  error?: string;
}

export async function testSupabaseConnection(customUrl?: string, customKey?: string): Promise<ConnectionTestResult> {
  const targetUrl = customUrl || supabaseUrl;
  const targetKey = customKey || supabaseAnonKey;

  const isConfigured = Boolean(
    targetUrl &&
    targetKey &&
    !targetUrl.includes('demo-placeholder') &&
    !targetKey.includes('demo-anon-key-placeholder')
  );

  if (!isConfigured) {
    return {
      connected: false,
      url: targetUrl,
      error: 'Environment variables NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are missing or set to placeholder.',
    };
  }

  const client = (customUrl && customKey)
    ? createClient(customUrl, customKey)
    : supabase;

  const start = performance.now();
  try {
    const [postsRes, catsRes] = await Promise.all([
      client.from('posts').select('*', { count: 'exact', head: true }),
      client.from('categories').select('*', { count: 'exact', head: true }),
    ]);

    const latencyMs = Math.round(performance.now() - start);

    if (postsRes.error && catsRes.error) {
      return {
        connected: false,
        latencyMs,
        url: targetUrl,
        error: postsRes.error.message || catsRes.error?.message,
      };
    }

    return {
      connected: true,
      latencyMs,
      postCount: postsRes.count ?? 0,
      categoryCount: catsRes.count ?? 0,
      url: targetUrl,
    };
  } catch (err: any) {
    return {
      connected: false,
      url: targetUrl,
      error: err?.message || 'Failed to communicate with Supabase API.',
    };
  }
}


