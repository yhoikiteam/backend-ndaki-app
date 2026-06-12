import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ─── Auth helper ──────────────────────────────────────────────────────────────

async function getUserFromRequest(req: NextRequest): Promise<string | null> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  const jwt = authHeader.slice(7);
  const { data: { user }, error } = await supabase.auth.getUser(jwt);
  if (error || !user) return null;
  return user.id;
}

// ─── GET: ambil notifikasi ────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const userId = await getUserFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get('limit') ?? 20), 50);
  const offset = Number(searchParams.get('offset') ?? 0);
  const unreadOnly = searchParams.get('unread_only') === 'true';

  let query = supabase
    .from('notifications_feed')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (unreadOnly) {
    query = query.eq('is_read', false);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[feed GET] Supabase error:', error);
    return NextResponse.json({ error: 'Failed to fetch feed' }, { status: 500 });
  }

  // Unread count terpisah (untuk badge di RN)
  const { count: unreadCount } = await supabase
    .from('notifications_feed')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  return NextResponse.json({
    notifications: data ?? [],
    unreadCount: unreadCount ?? 0,
    pagination: { limit, offset, returned: data?.length ?? 0 },
  });
}

// ─── PATCH: mark as read ──────────────────────────────────────────────────────

export async function PATCH(req: NextRequest) {
  const userId = await getUserFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, markAll } = body;

    if (markAll === true) {
      // Mark semua milik user sebagai read
      const { error } = await supabase
        .from('notifications_feed')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      if (error) {
        return NextResponse.json({ error: 'Failed to mark all as read' }, { status: 500 });
      }
      return NextResponse.json({ ok: true, updated: 'all' });
    }

    if (!id) {
      return NextResponse.json({ error: 'id or markAll required' }, { status: 400 });
    }

    // Mark satu notif — pastikan milik user ini (security)
    const { error } = await supabase
      .from('notifications_feed')
      .update({ is_read: true })
      .eq('id', id)
      .eq('user_id', userId); // ← security: user hanya bisa update miliknya sendiri

    if (error) {
      return NextResponse.json({ error: 'Failed to mark as read' }, { status: 500 });
    }

    return NextResponse.json({ ok: true, updated: id });

  } catch (err) {
    console.error('[feed PATCH] error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}