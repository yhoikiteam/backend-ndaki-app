/**
 * app/api/notifications/register-token/route.ts
 *
 * Dipanggil dari React Native saat:
 *   - App pertama kali dibuka (setelah login)
 *   - FCM token di-refresh (onTokenRefresh listener)
 *
 * Body: { fcmToken: string }
 * Header: Authorization: Bearer <supabase_jwt>
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!  // service role — bypass RLS untuk update users
);

export async function POST(req: NextRequest) {
  try {
    // ── Auth: verifikasi JWT dari RN ────────────────────────────────────────
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const jwt = authHeader.slice(7);

    const { data: { user }, error: authError } = await supabase.auth.getUser(jwt);
    if (authError || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    // ── Body ────────────────────────────────────────────────────────────────
    const { fcmToken } = await req.json();
    if (!fcmToken || typeof fcmToken !== 'string') {
      return NextResponse.json({ error: 'fcmToken required' }, { status: 400 });
    }

    // ── Simpan ke users.fcm_token ───────────────────────────────────────────
    const { error: updateError } = await supabase
      .from('users')
      .update({
        fcm_token: fcmToken,
        fcm_updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (updateError) {
      console.error('[register-token] Supabase update error:', updateError);
      return NextResponse.json({ error: 'Failed to save token' }, { status: 500 });
    }

    console.log(`[register-token] Token saved for user ${user.id}`);
    return NextResponse.json({ ok: true });

  } catch (err) {
    console.error('[register-token] Unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}