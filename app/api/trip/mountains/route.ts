/**
 * GET /api/trip/mountains
 * Public — tidak memerlukan Authorization
 *
 * Mengembalikan daftar gunung beserta basecamp-nya.
 * Digunakan di CreateTripScreen untuk memilih gunung & basecamp.
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/src/lib/supabase';

export async function GET(_req: NextRequest) {
  try {
    const { data, error } = await supabaseAdmin
      .from('mountains')
      .select(`
        id,
        mountain_name,
        slug,
        elevation,
        latitude,
        longitude,
        province,
        trail_status,
        basecamps (
          id,
          name,
          is_partner,
          ticket_price,
          quota,
          is_open,
          logistics_required,
          logistics_recommended
        )
      `)
      .order('mountain_name');

    if (error) throw error;

    const result = (data ?? []).map((m: any) => ({
      id: m.id,
      mountainName: m.mountain_name,
      elevation: m.elevation,
      trailStatus: m.trail_status ?? 'open',
      province: m.province,
      country: 'Indonesia',
      slug: m.slug,
      basecamps: (m.basecamps ?? []).map((b: any) => ({
        id: b.id,
        name: b.name,
        isPartner: b.is_partner,
        ticketPrice: b.ticket_price,
        quota: b.quota,
        isOpen: b.is_open,
        logisticsRequired: b.logistics_required ?? { camp: [], tektok: [] },
        logisticsRecommended: b.logistics_recommended ?? { camp: [], tektok: [] },
      })),
    }));

    return NextResponse.json(result);
  } catch (err: any) {
    console.error('[GET /api/trip/mountains]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
