/**
 * GET /api/trip/open
 * Public — tidak memerlukan Authorization
 *
 * Mengembalikan daftar open trip yang aktif (is_active = true).
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/src/lib/supabase';

export async function GET(_req: NextRequest) {
  try {
    const { data, error } = await supabaseAdmin
      .from('open_trips')
      .select(`
        id,
        title,
        organizer_name,
        base_price,
        date_start,
        date_end,
        duration_text,
        rating,
        review_count,
        slot_left,
        image_url,
        available_addons,
        mountains ( mountain_name, elevation, province )
      `)
      .eq('is_active', true)
      .order('date_start');

    if (error) throw error;

    const result = (data ?? []).map((ot: any) => {
      const mt = ot.mountains;
      const elevationNum: number = mt?.elevation ?? 0;
      const elevStr = elevationNum ? `${(elevationNum / 1000).toFixed(3)}m` : '—';

      return {
        id: ot.id,
        mountainName: mt?.mountain_name ?? '—',
        organizer: ot.organizer_name,
        price: ot.base_price,
        priceText: `Rp ${ot.base_price.toLocaleString('id-ID')}`,
        rating: ot.rating,
        reviewCount: ot.review_count,
        dateStart: ot.date_start,
        dateEnd: ot.date_end,
        durationText: ot.duration_text,
        elevation: elevStr,
        slotsLeft: ot.slot_left,
        category: mt?.province ?? '—',
        imageUrl: ot.image_url ?? null,
        availableAddons: ot.available_addons ?? [],
      };
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error('[GET /api/trip/open]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
