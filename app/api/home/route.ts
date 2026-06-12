/**
 * GET /api/home
 *
 * Mengembalikan semua data yang dibutuhkan HomeScreen:
 * - mountains       : daftar gunung + basecamp
 * - activeTrips     : trip milik user (status Belum Mulai / Berlangsung)
 * - preparations    : ringkasan logistik per trip
 * - trailConditions : kondisi jalur per gunung
 *
 * Auth: Bearer token (wajib — user harus login)
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isNextResponse } from '@/src/lib/auth';
import { supabaseAdmin } from '@/src/lib/supabase';

export async function GET(req: NextRequest) {
  // ── Auth ──────────────────────────────────────────────────────────────────
  const auth = await requireAuth(req);
  if (isNextResponse(auth)) return auth;
  const { userId } = auth;

  try {
    // ── 1. Mountains + Basecamps ─────────────────────────────────────────────
    const { data: mountainRows, error: mErr } = await supabaseAdmin
      .from('mountains')
      .select(`
        id,
        mountain_name,
        folder_name,
        slug,
        elevation,
        latitude,
        longitude,
        province,
        trail_status,
        updated_at,
        basecamps (
          id,
          name,
          is_partner,
          ticket_price,
          quota,
          latitude,
          longitude,
          elevation,
          is_open,
          logistics_required,
          logistics_recommended,
          pois,
          trail_distance_km,
          estimated_hiking_time_minutes,
          total_elevation_gain
        )
      `)
      .order('mountain_name');

    if (mErr) throw mErr;

    // ── 2. Active Trips milik user ───────────────────────────────────────────
    const { data: memberRows, error: tmErr } = await supabaseAdmin
      .from('trip_members')
      .select(`
        trip_id,
        trips (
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
          basecamp_id,
          mountains ( mountain_name, elevation ),
          basecamps ( name, is_partner, ticket_price )
        )
      `)
      .eq('user_id', userId)
      .in('trips.status', ['Belum Mulai', 'Berlangsung']);

    if (tmErr) throw tmErr;

    // ── [TAMBAHAN] Hitung member count per trip dari memberRows ───────────────
    const memberCountMap: Record<string, number> = {};
    (memberRows ?? []).forEach((r: any) => {
      const tid = (r.trips as any)?.id;
      if (tid) memberCountMap[tid] = (memberCountMap[tid] ?? 0) + 1;
    });

    // ── 2b. Ambil full_name leader dari public.users ─────────────────────────
    const leaderIds: string[] = [
      ...new Set(
        (memberRows ?? [])
          .map((r: any) => (r.trips as any)?.leader_id)
          .filter(Boolean) as string[]
      ),
    ];

    let userMap: Record<string, string> = {};
    if (leaderIds.length > 0) {
      const { data: userRows } = await supabaseAdmin
        .from('users')
        .select('id, full_name')
        .in('id', leaderIds);

      (userRows ?? []).forEach((u: any) => {
        userMap[u.id] = u.full_name ?? '';
      });
    }

    // ── 3. Logistics Checklist (untuk perhitungan preparations) ─────────────
    const tripIds: string[] = (memberRows ?? [])
      .map((r: any) => (r.trips as any)?.id)
      .filter(Boolean);

    let checklistRows: any[] = [];
    if (tripIds.length > 0) {
      const { data, error: lcErr } = await supabaseAdmin
        .from('logistics_checklist')
        .select('trip_id, category, item_name, is_checked, assigned_to')
        .in('trip_id', tripIds);

      if (lcErr) throw lcErr;
      checklistRows = data ?? [];
    }

    // ── TRANSFORM ─────────────────────────────────────────────────────────────

    // Mountains
    const mountains = (mountainRows ?? []).map((m: any) => ({
      id: m.id,
      mountainName: m.mountain_name,
      folderName: m.folder_name ?? '',
      province: m.province ?? '',
      // "Jawa Tengah" → "jawa_tengah" — subfolder di device & R2: mountains/jawa_tengah/merbabu.zip
      provinceFolder: (m.province ?? '').toLowerCase().trim().replace(/\s+/g, '_'),
      basecampName: m.basecamps?.[0]?.name ?? '',
      lat: m.latitude,
      lon: m.longitude,
      elevation: m.elevation,
      trailStatus: m.trail_status ?? 'open',
      imageUrl: null,
      basecamps: (m.basecamps ?? []).map((b: any) => ({
        id: b.id,
        name: b.name,
        isPartner: b.is_partner,
        ticketPrice: b.ticket_price,
        quota: b.quota,
        isOpen: b.is_open,
        logisticsRequired: b.logistics_required ?? { camp: [], tektok: [] },
        logisticsRecommended: b.logistics_recommended ?? { camp: [], tektok: [] },
        elevation: b.elevation,
        latitude: b.latitude,
        longitude: b.longitude,
      })),
    }));

    // Active Trips
    const activeTrips = (memberRows ?? [])
      .filter((r: any) => r.trips)
      .map((r: any) => {
        const t = r.trips as any;
        const mt = t.mountains;
        const bc = t.basecamps;
        const elevationNum: number = mt?.elevation ?? 0;
        const elevStr = elevationNum
          ? `${(elevationNum / 1000).toFixed(3).replace('.', '.')}m`
          : '—';

        return {
          id: t.id,
          tripCode: t.trip_code,
          mountainId: t.mountain_id,
          ownerName: userMap[t.leader_id] ?? '',
          dateStart: t.date_start,
          dateEnd: t.date_end,
          elevation: elevStr,
          slot: t.max_members ?? 10,
          memberCount: memberCountMap[t.id] ?? 1,
          type: t.trip_type ?? 'Camp',
          status: t.status ?? 'Belum Mulai',
          isOwner: t.leader_id === userId,
          basecampName: bc?.name ?? '',
          isPartnerBasecamp: bc?.is_partner ?? false,
          ticketPrice: bc?.ticket_price ?? 0,
        };
      });

    // Preparations (ringkasan per trip)
    const preparations = tripIds.map((tripId) => {
      const items = checklistRows.filter((c) => c.trip_id === tripId);
      const wajib = items.filter((c) => c.category === 'Wajib');
      const rekomendasi = items.filter((c) => c.category === 'Rekomendasi');
      const dibawa = items.filter((c) => c.is_checked);

      const tripRow = (memberRows ?? []).find((r: any) => (r.trips as any)?.id === tripId);
      const mountainId = (tripRow?.trips as any)?.mountain_id ?? '';

      return {
        tripId,
        mountainId,
        wajib: wajib.length,
        rekomendasi: rekomendasi.length,
        dibawa: dibawa.length,
        detailWajib: wajib.map((c) => c.item_name),
        detailRekomendasi: rekomendasi.map((c) => c.item_name),
        detailDibawa: dibawa.map((c) => c.item_name),
      };
    });

    // Trail Conditions
    const trailConditions = (mountainRows ?? []).map((m: any) => {
      const trailStatus: 'open' | 'closed' | 'warning' = m.trail_status ?? 'open';
      const pois: any[] = m.basecamps?.[0]?.pois ?? [];

      const WAYPOINT_TYPES = new Set(['basecamp', 'gate', 'shelter', 'ridge', 'summit']);
      const waypoints = pois.filter((p: any) => WAYPOINT_TYPES.has(p.type));

      const segments = waypoints.slice(0, -1).map((poi: any, i: number) => {
        const next = waypoints[i + 1];
        const elevGain = (next.elevation ?? 0) - (poi.elevation ?? 0);

        let difficulty = 'Mudah';
        if (elevGain > 400) difficulty = 'Sangat Sulit';
        else if (elevGain > 250) difficulty = 'Sulit';
        else if (elevGain > 120) difficulty = 'Menengah';

        const isUpperSegment = i >= waypoints.length - 3;
        let condition: string;
        let statusEmoji: string;

        if (trailStatus === 'closed') {
          condition = 'Tutup'; statusEmoji = '🔴';
        } else if (trailStatus === 'warning' && isUpperSegment) {
          condition = 'Berbahaya'; statusEmoji = '🔴';
        } else if (trailStatus === 'warning') {
          condition = 'Waspada'; statusEmoji = '🟡';
        } else if (isUpperSegment && difficulty === 'Sangat Sulit') {
          condition = 'Waspada'; statusEmoji = '🟡';
        } else {
          condition = 'Baik'; statusEmoji = '🟢';
        }

        return {
          from: poi.name,
          to: next.name,
          condition,
          difficulty,
          statusEmoji,
          note: poi.track_contour ?? '',
        };
      });

      return {
        mountainId: m.id,
        trailStatus,
        lastUpdated: m.updated_at?.split('T')[0] ?? '',
        segments,
      };
    });

    // ── RESPONSE ──────────────────────────────────────────────────────────────
    return NextResponse.json({
      mountains,
      activeTrips,
      preparations,
      trailConditions,
    });
  } catch (err: any) {
    console.error('[GET /api/home]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}