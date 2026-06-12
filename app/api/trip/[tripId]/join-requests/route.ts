/**
 * app/api/trip/[tripId]/join-requests/route.ts
 *
 * GET  → Ketua ambil semua pending requests untuk trip ini
 * POST → Member kirim request bergabung ke trip
 *
 * Setelah POST berhasil:
 * 1. Insert ke trip_join_requests (status: pending)
 * 2. Insert ke notifications_feed milik KETUA
 * 3. Kirim push notif FCM ke HP ketua
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendFCMToOne } from '@/src/lib/fcm';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

// ─── Auth helper ──────────────────────────────────────────────────────────────

async function getUser(req: NextRequest) {
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  const { data: { user }, error } = await supabase.auth.getUser(auth.slice(7));
  if (error || !user) return null;
  return user;
}

// ─── GET: Ketua ambil pending join requests ───────────────────────────────────

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ tripId: string }> }, // 💡 Ubah parameter kedua menjadi Promise (Standar Next.js 15)
) {
  const user = await getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // ── Unwrap params dengan await ─────────────────────────────────────────────
  const { tripId } = await context.params;

  const { data: trip, error: tripErr } = await supabase
    .from('trips')
    .select('id, leader_id')
    .eq('id', tripId)
    .single();

  if (tripErr || !trip) {
    return NextResponse.json({ error: 'Trip tidak ditemukan' }, { status: 404 });
  }
  if (trip.leader_id !== user.id) {
    return NextResponse.json({ error: 'Hanya ketua yang bisa melihat join requests' }, { status: 403 });
  }

  const { data: requests, error } = await supabase
    .from('trip_join_requests')
    .select(`
      id,
      status,
      message,
      requested_at,
      user_id,
      users!trip_join_requests_user_id_fkey (
        id,
        full_name,
        username,
        avatar_url
      )
    `)
    .eq('trip_id', tripId)
    .eq('status', 'pending')
    .order('requested_at', { ascending: true });

  if (error) {
    console.error('[join-requests GET]', error);
    return NextResponse.json({ error: 'Gagal ambil data' }, { status: 500 });
  }

  return NextResponse.json({
    requests: (requests ?? []).map(r => ({
      id: r.id,
      userId: r.user_id,
      userName: (r.users as any)?.full_name ?? (r.users as any)?.username ?? 'Unknown',
      userAvatarUrl: (r.users as any)?.avatar_url ?? null,
      message: r.message,
      requestedAt: r.requested_at,
      status: r.status,
    })),
    count: requests?.length ?? 0,
  });
}

// ─── POST: Member kirim request bergabung ─────────────────────────────────────

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ tripId: string }> }, // 💡 Ubah parameter kedua menjadi Promise (Standar Next.js 15)
) {
  const user = await getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // ── Unwrap params dengan await ─────────────────────────────────────────────
  const { tripId } = await context.params;

  // ── 1. Validasi trip ───────────────────────────────────────────────────────
  const { data: trip, error: tripErr } = await supabase
    .from('trips')
    .select(`
      id,
      trip_code,
      trip_name,
      status,
      leader_id,
      max_members,
      users!trips_leader_id_fkey (
        id,
        full_name,
        fcm_token
      )
    `)
    .eq('id', tripId)
    .single();

  if (tripErr || !trip) {
    return NextResponse.json({ error: 'Trip tidak ditemukan' }, { status: 404 });
  }

  if (trip.status !== 'Belum Mulai') {
    return NextResponse.json(
      { error: 'Trip sudah dimulai atau selesai, tidak bisa bergabung' },
      { status: 400 },
    );
  }

  if (trip.leader_id === user.id) {
    return NextResponse.json(
      { error: 'Kamu adalah ketua trip ini' },
      { status: 400 },
    );
  }

  // ── 2. Cek apakah sudah jadi member ───────────────────────────────────────
  const { data: existingMember } = await supabase
    .from('trip_members')
    .select('id')
    .eq('trip_id', tripId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (existingMember) {
    return NextResponse.json({ error: 'Kamu sudah bergabung di trip ini' }, { status: 409 });
  }

  // ── 3. Cek apakah sudah ada pending request ────────────────────────────────
  let insertedRequestId: string | null = null;

  const { data: existingReq } = await supabase
    .from('trip_join_requests')
    .select('id, status')
    .eq('trip_id', tripId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (existingReq) {
    if (existingReq.status === 'pending') {
      return NextResponse.json(
        { error: 'Kamu sudah punya permintaan bergabung yang sedang menunggu' },
        { status: 409 },
      );
    }
    if (existingReq.status === 'rejected') {
      // Kalau pernah ditolak, boleh request lagi — update status ke pending
      const { error: updateErr } = await supabase
        .from('trip_join_requests')
        .update({
          status: 'pending',
          requested_at: new Date().toISOString(),
          resolved_at: null,
          resolved_by: null,
        })
        .eq('id', existingReq.id);

      if (updateErr) {
        return NextResponse.json({ error: 'Gagal kirim ulang request' }, { status: 500 });
      }

      // Pakai id yang sudah ada
      insertedRequestId = existingReq.id;
    }
  } else {
    // ── 4. Cek kapasitas trip ────────────────────────────────────────────────
    const { count: memberCount } = await supabase
      .from('trip_members')
      .select('id', { count: 'exact', head: true })
      .eq('trip_id', tripId);

    if ((memberCount ?? 0) >= (trip.max_members ?? 10)) {
      return NextResponse.json({ error: 'Trip sudah penuh' }, { status: 400 });
    }

    // ── 5. Insert request baru, ambil id-nya ──────────────────────────────
    const body = await req.json().catch(() => ({}));
    const { data: newReq, error: insertErr } = await supabase
      .from('trip_join_requests')
      .insert({
        trip_id: tripId,
        user_id: user.id,
        status: 'pending',
        message: body.message ?? null,
      })
      .select('id')
      .single();

    if (insertErr) {
      console.error('[join-requests POST] insert error:', insertErr);
      return NextResponse.json({ error: 'Gagal kirim request' }, { status: 500 });
    }

    insertedRequestId = newReq.id;
  }

  // ── 6. Ambil data user yang request (untuk notif) ─────────────────────────
  const { data: requestUser } = await supabase
    .from('users')
    .select('full_name, username, avatar_url')
    .eq('id', user.id)
    .single();

  const requesterName = requestUser?.full_name ?? requestUser?.username ?? 'Seseorang';
  const leader = trip.users as any;
  const leaderFcmToken: string | null = leader?.fcm_token ?? null;

  // ── 7. Simpan ke notifications_feed milik KETUA ───────────────────────────
  await supabase.from('notifications_feed').insert({
    user_id: trip.leader_id,
    kind: 'join_request',
    title: 'Permintaan Bergabung',
    description: `${requesterName} ingin bergabung ke trip ${trip.trip_name}`,
    emoji: '🙋',
    severity: 'medium',
    category: 'trip',
    is_read: false,
    actions_payload: [
      {
        id: 'approve',
        label: '✅ Setujui',
        actionType: 'api_call',
        apiEndpoint: `/api/trip/${tripId}/join-requests/${insertedRequestId!}/approve`,
        style: 'primary',
      },
      {
        id: 'reject',
        label: '❌ Tolak',
        actionType: 'api_call',
        apiEndpoint: `/api/trip/${tripId}/join-requests/${insertedRequestId!}/reject`,
        style: 'secondary',
      },
    ],
    created_at: new Date().toISOString(),
  });

  // ── 8. Push notif FCM ke ketua ────────────────────────────────────────────
  if (leaderFcmToken) {
    await sendFCMToOne({
      fcmToken: leaderFcmToken,
      kind: 'join_request',
      title: 'Permintaan Bergabung',
      description: `${requesterName} ingin bergabung ke trip ${trip.trip_name}`,
      emoji: '🙋',
      severity: 'medium',
      data: {
        tripId,
        requestId: insertedRequestId!,
        requestUserId: user.id,
        requestUserName: requesterName,
        screen: 'Notification',
      },
    }).catch(e => console.warn('[join-requests POST] FCM error (non-fatal):', e));
  } else {
    console.warn(`[join-requests POST] Leader ${trip.leader_id} tidak punya FCM token`);
  }

  return NextResponse.json({
    ok: true,
    message: 'Permintaan berhasil dikirim ke ketua',
    tripName: trip.trip_name,
  });
}