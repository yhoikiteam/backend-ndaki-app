// app/api/trip/user-trips/route.ts
//
// GET /api/trip/user-trips
// Dipakai oleh: TripScreen — Tab "Trip Aktif" dan "Riwayat"
//
// Header wajib:
//   Authorization: Bearer <access_token>
//
// Response 200:
// {
//   active:  ActiveTrip[],   // status = 'Belum Mulai' | 'Berlangsung'
//   history: ActiveTrip[]    // status = 'Selesai'
// }
//
// ActiveTrip shape (sesuai interface di TripScreen.tsx):
// {
//   id, mountainName, basecampName, mountainId,
//   teamName, dateStart, dateEnd, elevation,
//   memberCount, type, status,
//   isOwner, isPartnerBasecamp, ticketPrice, imageUrl?
// }

import { supabaseAdmin } from '@/src/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isNextResponse } from '@/src/lib/auth';

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (isNextResponse(auth)) return auth;
  const { userId: user_id } = auth;

  // Ambil semua trip_id yang diikuti user
  const { data: memberRows, error: memberError } = await supabaseAdmin
    .from('trip_members')
    .select('trip_id')
    .eq('user_id', user_id);

  if (memberError) {
    return NextResponse.json({ error: memberError.message }, { status: 500 });
  }

  const tripIds = (memberRows ?? []).map((r: any) => r.trip_id);

  if (tripIds.length === 0) {
    return NextResponse.json({ active: [], history: [] });
  }

  // Ambil detail semua trip
  const { data: trips, error: tripsError } = await supabaseAdmin
    .from('trips')
    .select(`
      id,
      trip_name,
      trip_type,
      date_start,
      date_end,
      status,
      leader_id,
      mountain_id,
      basecamp_id,
      mountains ( mountain_name, elevation ),
      basecamps ( name, is_partner, ticket_price )
    `)
    .in('id', tripIds)
    .order('date_start', { ascending: true });

  if (tripsError) {
    return NextResponse.json({ error: tripsError.message }, { status: 500 });
  }

  // Hitung jumlah anggota per trip
  const { data: memberCounts } = await supabaseAdmin
    .from('trip_members')
    .select('trip_id')
    .in('trip_id', tripIds);

  const countMap: Record<string, number> = {};
  (memberCounts ?? []).forEach((r: any) => {
    countMap[r.trip_id] = (countMap[r.trip_id] ?? 0) + 1;
  });

  const mapTrip = (t: any) => ({
    id: t.id,
    mountainName: t.mountains?.mountain_name ?? '',
    basecampName: t.basecamps?.name ?? '',
    mountainId: t.mountain_id,
    teamName: t.trip_name,
    dateStart: t.date_start,
    dateEnd: t.date_end,
    elevation: t.mountains?.elevation ? `${(t.mountains.elevation / 1000).toFixed(3)}m` : '',
    memberCount: countMap[t.id] ?? 1,
    type: t.trip_type as 'Camp' | 'TekTok' | 'Summit',
    status: t.status as 'Belum Mulai' | 'Berlangsung' | 'Selesai',
    isOwner: t.leader_id === user_id,
    isPartnerBasecamp: t.basecamps?.is_partner ?? false,
    ticketPrice: t.basecamps?.ticket_price ?? 0,
    imageUrl: null,
  });

  const active = (trips ?? [])
    .filter((t: any) => t.status !== 'Selesai')
    .map(mapTrip);

  const history = (trips ?? [])
    .filter((t: any) => t.status === 'Selesai')
    .map(mapTrip);

  return NextResponse.json({ active, history });
}
