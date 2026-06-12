import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isNextResponse } from '@/src/lib/auth';
import { supabaseAdmin } from '@/src/lib/supabase';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const auth = await requireAuth(req);
  if (isNextResponse(auth)) return auth;
  const { userId } = auth;

  const { tripId } = await params;

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { name, leaderId } = body;

  try {
    // Verifikasi kepemilikan
    const { data: trip, error: tErr } = await supabaseAdmin
      .from('trips')
      .select('leader_id')
      .eq('id', tripId)
      .single();

    if (tErr || !trip) {
      return NextResponse.json({ error: 'Trip tidak ditemukan' }, { status: 404 });
    }

    if (trip.leader_id !== userId) {
      return NextResponse.json(
        { error: 'Hanya ketua trip yang dapat mengedit informasi tim' },
        { status: 403 }
      );
    }

    // Tidak ada field yang diisi
    if (!name && !leaderId) {
      return NextResponse.json({ ok: true, message: 'Tidak ada perubahan.' });
    }

    // Jika leaderId diisi, pastikan user tersebut adalah anggota trip
    if (leaderId) {
      const { data: member } = await supabaseAdmin
        .from('trip_members')
        .select('user_id')
        .eq('trip_id', tripId)
        .eq('user_id', leaderId)
        .maybeSingle();

      if (!member) {
        return NextResponse.json(
          { error: 'User baru belum terdaftar sebagai anggota trip' },
          { status: 400 }
        );
      }
    }

    const updatePayload: Record<string, any> = {};
    if (name) updatePayload.trip_name = name;
    if (leaderId) updatePayload.leader_id = leaderId;

    const { error: uErr } = await supabaseAdmin
      .from('trips')
      .update(updatePayload)
      .eq('id', tripId);

    if (uErr) throw uErr;

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('[PATCH /api/trip/[tripId]/team]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
