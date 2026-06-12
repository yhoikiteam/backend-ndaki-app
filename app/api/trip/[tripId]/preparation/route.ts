/**
 * GET /api/trip/[tripId]/preparation
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/src/lib/supabase';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const { tripId } = await params;

  try {
    // ── Trip ─────────────────────────────────────────────────────────────────
    const { data: trip, error: tErr } = await supabaseAdmin
      .from('trips')
      .select(`
        id,
        trip_code,
        trip_name,
        mountain_id,
        leader_id,
        date_start,
        date_end,
        trip_type,
        status,
        max_members,
        is_paid,
        total_payment,
        mountains ( mountain_name, elevation, province, trail_status, latitude, longitude ),
        basecamps ( id, name, is_partner, ticket_price, elevation )
      `)
      .eq('id', tripId)
      .single();

    if (tErr || !trip) {
      return NextResponse.json({ error: 'Trip tidak ditemukan' }, { status: 404 });
    }

    // ── Members ───────────────────────────────────────────────────────────────
    const { data: memberRows, error: mErr } = await supabaseAdmin
      .from('trip_members')
      .select(`
        user_id,
        users ( id, full_name, avatar_url )
      `)
      .eq('trip_id', tripId);

    if (mErr) throw mErr;

    const members = (memberRows ?? []).map((mr: any) => ({
      id: mr.users?.id ?? mr.user_id,
      name: mr.users?.full_name ?? 'Anggota',
      role: mr.user_id === trip.leader_id ? 'Ketua' : 'Anggota',
      ticketPaid: false,
      avatarUrl: mr.users?.avatar_url ?? null,
    }));

    // ── Checklist Items ───────────────────────────────────────────────────────
    const { data: items, error: iErr } = await supabaseAdmin
      .from('logistics_checklist')
      .select('id, category, item_name, is_checked, assigned_to, assigned_to_user')
      .eq('trip_id', tripId)
      .order('category')
      .order('item_name');

    if (iErr) throw iErr;

    const mappedItems = (items ?? []).map((item: any) => ({
      id: item.id,
      name: item.item_name,
      count: 1,
      category: item.category,
      type: item.assigned_to ? 'Tim' : 'Pribadi',
      carriedBy: item.assigned_to_user ?? undefined,
      packed: item.is_checked,
    }));

    // ── Build Response ────────────────────────────────────────────────────────
    const mt = (trip as any).mountains;
    const bc = (trip as any).basecamps;
    const elevationNum: number = mt?.elevation ?? 0;

    return NextResponse.json({
      trip: {
        id: trip.id,
        tripCode: trip.trip_code,
        mountainName: mt?.mountain_name ?? '—',
        basecampName: bc?.name ?? '—',
        mountainId: trip.mountain_id,
        mountainFolder: mt?.folder_name ?? trip.mountain_id,
        provinceFolder: mt?.province_folder ?? mt?.province ?? '',
        tripType: trip.trip_type,
        dateStart: trip.date_start,
        dateEnd: trip.date_end,
        status: trip.status,
        isPartnerBasecamp: bc?.is_partner ?? false,
        ticketPricePerPerson: bc?.ticket_price ?? 0,
      },
      mountain: {
        id: trip.mountain_id,
        lat: mt?.latitude ?? 0,
        lon: mt?.longitude ?? 0,
        elevation: elevationNum,
      },
      team: {
        name: trip.trip_name,
        leaderId: trip.leader_id,
        description: '',
        members,
      },
      items: mappedItems,
    });
  } catch (err: any) {
    console.error('[GET /api/trip/[tripId]/preparation]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}