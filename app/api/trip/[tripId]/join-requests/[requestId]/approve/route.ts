/**
 * app/api/trip/[tripId]/join-requests/[requestId]/approve/route.ts
 *
 * POST /api/trip/:tripId/join-requests/:requestId/approve
 *
 * Hanya ketua trip yang bisa memanggil endpoint ini.
 *
 * Flow:
 * 1. Validasi ketua + request pending
 * 2. Update status → 'approved'
 * 3. Insert ke trip_members
 * 4. Insert notif ke notifications_feed milik member
 * 5. Push FCM ke HP member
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
  { params }: { params: Promise<{ tripId: string; requestId: string }> }, // 💡 Perbaikan Tipe Data ke Promise
) {
  const user = await getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // ── 0. Unwrap params dengan await ─────────────────────────────────────────
  const { tripId, requestId } = await params;

  // ── 1. Ambil trip + validasi ketua ────────────────────────────────────────
  const { data: trip, error: tripErr } = await supabase
    .from('trips')
    .select('id, trip_name, trip_code, leader_id')
    .eq('id', tripId)
    .single();

  if (tripErr || !trip) {
    return NextResponse.json({ error: 'Trip tidak ditemukan' }, { status: 404 });
  }
  if (trip.leader_id !== user.id) {
    return NextResponse.json({ error: 'Hanya ketua yang bisa approve' }, { status: 403 });
  }

  // ── 2. Ambil join request + data member ───────────────────────────────────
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

  // ── 3. Update status → approved (atomic dengan insert trip_members) ───────
  const [updateResult, insertResult] = await Promise.all([
    supabase
      .from('trip_join_requests')
      .update({
        status: 'approved',
        resolved_at: new Date().toISOString(),
        resolved_by: user.id,
      })
      .eq('id', requestId),

    supabase
      .from('trip_members')
      .insert({ trip_id: tripId, user_id: memberId })
      .select('id')
      .single(),
  ]);

  if (updateResult.error) {
    console.error('[approve] update error:', updateResult.error);
    return NextResponse.json({ error: 'Gagal update status request' }, { status: 500 });
  }

  if (insertResult.error) {
    // Kalau gagal insert (misal sudah jadi member), rollback update
    if (insertResult.error.code === '23505') {
      // Unique constraint — sudah jadi member, tetap ok
      console.warn('[approve] Member sudah ada di trip_members, skip insert');
    } else {
      console.error('[approve] insert trip_members error:', insertResult.error);
      // Rollback
      await supabase
        .from('trip_join_requests')
        .update({ status: 'pending', resolved_at: null, resolved_by: null })
        .eq('id', requestId);
      return NextResponse.json({ error: 'Gagal tambahkan member ke trip' }, { status: 500 });
    }
  }

  // ── 4. Simpan notif ke notifications_feed milik MEMBER ────────────────────
  await supabase.from('notifications_feed').insert({
    user_id: memberId,
    kind: 'join_approved',
    title: 'Permintaan Bergabung Disetujui! 🎉',
    description: `Kamu resmi bergabung ke trip ${trip.trip_name}. Cek persiapan sekarang!`,
    emoji: '✅',
    severity: 'low',
    category: 'trip',
    is_read: false,
    actions_payload: [
      {
        id: 'view_prep',
        label: '🎒 Lihat Persiapan',
        actionType: 'navigate',
        targetScreen: 'Preparation',
        targetParams: { tripId },
        style: 'primary',
      },
    ],
    created_at: new Date().toISOString(),
  });

  // ── 5. Push FCM ke HP member ──────────────────────────────────────────────
  if (memberFcmToken) {
    await sendFCMToOne({
      fcmToken: memberFcmToken,
      kind: 'join_approved',
      title: 'Permintaan Disetujui! 🎉',
      description: `Kamu resmi bergabung ke trip ${trip.trip_name}. Cek persiapan sekarang!`,
      emoji: '✅',
      severity: 'low',
      data: {
        tripId,
        screen: 'Preparation',
      },
    }).catch(e => console.warn('[approve] FCM error (non-fatal):', e));
  } else {
    console.warn(`[approve] Member ${memberId} tidak punya FCM token`);
  }

  console.log(`[approve] ${memberName} disetujui masuk trip ${tripId}`);

  return NextResponse.json({
    ok: true,
    message: `${memberName} berhasil disetujui`,
    memberId,
    memberName,
    tripMemberId: insertResult.data?.id ?? null,
  });
}