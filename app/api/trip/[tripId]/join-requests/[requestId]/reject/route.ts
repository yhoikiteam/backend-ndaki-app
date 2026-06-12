/**
 * app/api/trip/[tripId]/join-requests/[requestId]/reject/route.ts
 *
 * POST /api/trip/:tripId/join-requests/:requestId/reject
 *
 * Hanya ketua trip yang bisa memanggil endpoint ini.
 *
 * Flow:
 * 1. Validasi ketua + request pending
 * 2. Update status → 'rejected'
 * 3. Insert notif ke notifications_feed milik member
 * 4. Push FCM ke HP member
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendFCMToOne } from '@/src/lib/fcm';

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

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string; requestId: string }> }, // 💡 Perbaikan Tipe Data ke Promise sesuai Next.js 15
) {
  const user = await getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // ── 0. Unwrap params dengan await ─────────────────────────────────────────
  const { tripId, requestId } = await params;

  // ── 1. Ambil trip + validasi ketua ────────────────────────────────────────
  const { data: trip, error: tripErr } = await supabase
    .from('trips')
    .select('id, trip_name, leader_id')
    .eq('id', tripId)
    .single();

  if (tripErr || !trip) {
    return NextResponse.json({ error: 'Trip tidak ditemukan' }, { status: 404 });
  }
  if (trip.leader_id !== user.id) {
    return NextResponse.json({ error: 'Hanya ketua yang bisa reject' }, { status: 403 });
  }

  // ── 2. Ambil join request ─────────────────────────────────────────────────
  const { data: joinReq, error: reqErr } = await supabase
    .from('trip_join_requests')
    .select(`
      id,
      user_id,
      status,
      users!trip_join_requests_user_id_fkey (
        id,
        full_name,
        username,
        fcm_token
      )
    `)
    .eq('id', requestId)
    .eq('trip_id', tripId)
    .single();

  if (reqErr || !joinReq) {
    return NextResponse.json({ error: 'Request tidak ditemukan' }, { status: 404 });
  }
  if (joinReq.status !== 'pending') {
    return NextResponse.json({ error: `Request sudah ${joinReq.status}` }, { status: 409 });
  }

  const member = joinReq.users as any;
  const memberName: string = member?.full_name ?? member?.username ?? 'Member';
  const memberFcmToken: string | null = member?.fcm_token ?? null;
  const memberId: string = joinReq.user_id;

  // Opsional: ambil alasan penolakan dari body
  const body = await req.json().catch(() => ({}));
  const reason: string = body.reason ?? '';

  // ── 3. Update status → rejected ───────────────────────────────────────────
  const { error: updateErr } = await supabase
    .from('trip_join_requests')
    .update({
      status: 'rejected',
      resolved_at: new Date().toISOString(),
      resolved_by: user.id,
    })
    .eq('id', requestId);

  if (updateErr) {
    console.error('[reject] update error:', updateErr);
    return NextResponse.json({ error: 'Gagal update status request' }, { status: 500 });
  }

  // ── 4. Simpan notif ke notifications_feed milik MEMBER ────────────────────
  const notifDesc = reason
    ? `Permintaanmu bergabung ke trip ${trip.trip_name} ditolak. Alasan: ${reason}`
    : `Permintaanmu bergabung ke trip ${trip.trip_name} tidak disetujui oleh ketua.`;

  await supabase.from('notifications_feed').insert({
    user_id: memberId,
    kind: 'join_rejected',
    title: 'Permintaan Bergabung Ditolak',
    description: notifDesc,
    emoji: '❌',
    severity: 'low',
    category: 'trip',
    is_read: false,
    actions_payload: [],
    created_at: new Date().toISOString(),
  });

  // ── 5. Push FCM ke HP member ──────────────────────────────────────────────
  if (memberFcmToken) {
    await sendFCMToOne({
      fcmToken: memberFcmToken,
      kind: 'join_rejected',
      title: 'Permintaan Bergabung Ditolak',
      description: notifDesc,
      emoji: '❌',
      severity: 'low',
      data: {
        tripId,
        screen: 'Notification',
      },
    }).catch(e => console.warn('[reject] FCM error (non-fatal):', e));
  } else {
    console.warn(`[reject] Member ${memberId} tidak punya FCM token`);
  }

  console.log(`[reject] ${memberName} ditolak dari trip ${tripId}${reason ? ` — alasan: ${reason}` : ''}`);

  return NextResponse.json({
    ok: true,
    message: `Permintaan ${memberName} ditolak`,
    memberId,
    memberName,
  });
}