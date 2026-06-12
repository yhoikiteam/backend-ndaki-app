/**
 * POST /api/trip/create
 * Auth: Bearer token wajib
 *
 * Membuat trip baru, auto-add leader ke trip_members,
 * dan seed logistik checklist dari basecamp.logistics_required.
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isNextResponse } from '@/src/lib/auth';
import { supabaseAdmin } from '@/src/lib/supabase';

function generateTripCode(length = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export async function POST(req: NextRequest) {
  // ── Auth ──────────────────────────────────────────────────────────────────
  const auth = await requireAuth(req);
  if (isNextResponse(auth)) return auth;
  const { userId } = auth;

  // ── Body ──────────────────────────────────────────────────────────────────
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { mountainId, basecampId, tripType, dateStart, dateEnd } = body;

  if (!mountainId || !basecampId || !tripType || !dateStart) {
    return NextResponse.json({ error: 'Field wajib tidak lengkap' }, { status: 400 });
  }
  if (tripType === 'Camp' && !dateEnd) {
    return NextResponse.json(
      { error: 'dateEnd wajib diisi untuk tripType Camp' },
      { status: 400 }
    );
  }

  const resolvedDateEnd = tripType === 'TekTok' ? dateStart : dateEnd;

  try {
    // ── Ambil data mountain + basecamp ──────────────────────────────────────
    const { data: mountain, error: mErr } = await supabaseAdmin
      .from('mountains')
      .select('mountain_name')
      .eq('id', mountainId)
      .single();

    if (mErr || !mountain) {
      return NextResponse.json({ error: 'Mountain tidak ditemukan' }, { status: 400 });
    }

    const { data: basecamp, error: bErr } = await supabaseAdmin
      .from('basecamps')
      .select('logistics_required')
      .eq('id', basecampId)
      .single();

    if (bErr || !basecamp) {
      return NextResponse.json({ error: 'Basecamp tidak ditemukan' }, { status: 400 });
    }

    // ── Generate trip_code unik ──────────────────────────────────────────────
    let tripCode = generateTripCode();
    // Pastikan unique (retry sederhana)
    for (let i = 0; i < 5; i++) {
      const { data: existing } = await supabaseAdmin
        .from('trips')
        .select('id')
        .eq('trip_code', tripCode)
        .maybeSingle();
      if (!existing) break;
      tripCode = generateTripCode();
    }

    // ── Insert trip ──────────────────────────────────────────────────────────
    const tripName = `Pendakian Gunung ${mountain.mountain_name}`;
    const { data: trip, error: tErr } = await supabaseAdmin
      .from('trips')
      .insert({
        trip_code: tripCode,
        trip_name: tripName,
        mountain_id: mountainId,
        leader_id: userId,
        date_start: dateStart,
        date_end: resolvedDateEnd,
        trip_type: tripType,
        status: 'Belum Mulai',
        basecamp_id: basecampId,
      })
      .select('id, trip_code')
      .single();

    if (tErr || !trip) throw tErr;

    // ── Add leader ke trip_members ───────────────────────────────────────────
    await supabaseAdmin
      .from('trip_members')
      .insert({ trip_id: trip.id, user_id: userId });

    // ── Seed logistik checklist dari logistics_required ──────────────────────
    const logReq = basecamp.logistics_required ?? {};
    // logistics_required: { camp: string[], tektok: string[] }
    const typeKey = tripType === 'Camp' ? 'camp' : 'tektok';
    const requiredItems: string[] = logReq[typeKey] ?? [];

    if (requiredItems.length > 0) {
      const checklistPayload = requiredItems.map((itemName: string) => ({
        trip_id: trip.id,
        category: 'Wajib',
        item_name: itemName,
        is_checked: false,
      }));
      await supabaseAdmin.from('logistics_checklist').insert(checklistPayload);
    }

    return NextResponse.json(
      { tripId: trip.id, tripCode: trip.trip_code },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('[POST /api/trip/create]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
