import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { canReadDashboardKeys, testProviders } from '../../../../lib/aiChat';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Admins only: try each AI provider that has a key and return the exact result (no keys are returned). */
export async function POST(req: NextRequest) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!token) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  if (!url || !key) return NextResponse.json({ error: 'Server is not configured.' }, { status: 503 });
  const sb = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return NextResponse.json({ error: 'Invalid or expired session.' }, { status: 401 });
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (isAdmin !== true) return NextResponse.json({ error: 'Administrators only.' }, { status: 403 });

  const results = await testProviders();
  return NextResponse.json({ store: canReadDashboardKeys(), results });
}
