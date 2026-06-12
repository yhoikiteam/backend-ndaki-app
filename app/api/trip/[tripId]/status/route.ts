/**
 * PATCH /api/trip/[tripId]/status
 * Auth: Bearer token — hanya ketua trip
 *
 * Mengubah status trip.
 * Status valid: "Belum Mulai" | "Berlangsung" | "Selesai"
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isNextResponse } from '@/src/lib/auth';
import { supabaseAdmin } from '@/src/lib/supabase';

const VALID_STATUSES = ['Belum Mulai', 'Berlangsung', 'Selesai'] as const;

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

  const { status } = body;

  if (!VALID_STATUSES.includes(status)) {
    return NextResponse.json(
      { error: `Status tidak valid. Pilihan: ${VALID_STATUSES.join(' | ')}` },
      { status: 400 }
    );
  }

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
        { error: 'Hanya ketua trip yang dapat mengubah status' },
        { status: 403 }
      );
    }

    const { error: uErr } = await supabaseAdmin
      .from('trips')
      .update({ status })
      .eq('id', tripId);

    if (uErr) throw uErr;

    return NextResponse.json({ ok: true, status });
  } catch (err: any) {
    console.error('[PATCH /api/trip/[tripId]/status]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
