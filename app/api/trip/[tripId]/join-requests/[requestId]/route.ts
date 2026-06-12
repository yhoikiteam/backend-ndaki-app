// app/api/trip/[tripId]/join-requests/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

async function getUser(req: NextRequest) {
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  const { data: { user }, error } = await supabase.auth.getUser(auth.slice(7));
  if (error || !user) return null;
  return user;
}

// ═════════════════════════════════════════════════════════════════════════════
// GET: Mengambil daftar request bergabung (Hanya untuk Ketua Trip)
// ═════════════════════════════════════════════════════════════════════════════
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ tripId: string }> }, // 💡 Menggunakan context utuh untuk menghindari bug compiler
) {
  const user = await getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // ── 0. Unwrap params dengan await ─────────────────────────────────────────
  const { tripId } = await context.params;

  // ── 1. Validasi: Pastikan user yang mengakses adalah ketua/leader trip ─────
  const { data: trip, error: tripErr } = await supabase
    .from('trips')
    .select('leader_id')
    .eq('id', tripId)
    .single();

  if (tripErr || !trip) {
    return NextResponse.json({ error: 'Trip tidak ditemukan' }, { status: 404 });
  }

  if (trip.leader_id !== user.id) {
    return NextResponse.json({ error: 'Hanya ketua yang bisa melihat request' }, { status: 403 });
  }

  // ── 2. Ambil data join requests dengan relasi ke tabel users ──────────────
  const { data: requestsData, error: reqErr, count } = await supabase
    .from('trip_join_requests')
    .select(`
      id,
      user_id,
      message,
      status,
      created_at,
      users!trip_join_requests_user_id_fkey (
        id,
        full_name,
        username,
        avatar_url
      )
    `, { count: 'exact' })
    .eq('trip_id', tripId)
    .order('created_at', { ascending: false });

  if (reqErr) {
    console.error('[GET join-requests] error:', reqErr);
    return NextResponse.json({ error: 'Gagal mengambil data requests' }, { status: 500 });
  }

  // ── 3. Mapping data agar pas dengan struktur type { requests, count } kamu ──
  const formattedRequests = (requestsData ?? []).map((r: any) => {
    const u = r.users;
    return {
      id: r.id,
      userId: r.user_id,
      userName: u?.full_name ?? u?.username ?? 'Member',
      userAvatarUrl: u?.avatar_url ?? null,
      message: r.message,
      requestedAt: r.created_at,
      status: r.status,
    };
  });

  return NextResponse.json({
    requests: formattedRequests,
    count: count ?? 0,
  });
}

// ═════════════════════════════════════════════════════════════════════════════
// POST: Mengirim permintaan gabung baru (Untuk User/Pendaki)
// ═════════════════════════════════════════════════════════════════════════════
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ tripId: string }> }, // 💡 Disamakan menggunakan pola context utuh
) {
  const user = await getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // ── 0. Unwrap params dengan await ─────────────────────────────────────────
  const { tripId } = await context.params;

  const body = await req.json().catch(() => ({}));
  const message = body.message ?? '';

  // Validasi duplikasi atau trip eksis sebelum insert
  const { data: existingReq } = await supabase
    .from('trip_join_requests')
    .select('status')
    .eq('trip_id', tripId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (existingReq) {
    return NextResponse.json({ error: 'Kamu sudah mengirim request ke trip ini' }, { status: 409 });
  }

  const { data: newReq, error: insertErr } = await supabase
    .from('trip_join_requests')
    .insert({
      trip_id: tripId,
      user_id: user.id,
      message: message,
      status: 'pending',
    })
    .select('id')
    .single();

  if (insertErr) {
    console.error('[POST join-requests] error:', insertErr);
    return NextResponse.json({ error: 'Gagal mengirim permintaan bergabung' }, { status: 500 });
  }

  // 💡 Mengembalikan error as null atau disesuaikan agar struktur union tipe response di level route handler aman digabung dengan GET
  return NextResponse.json({ 
    error: null,
    ok: true, 
    message: 'Berhasil mengirim request', 
    id: newReq.id 
  } as any);
}