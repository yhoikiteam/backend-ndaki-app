/**
 * GET  /api/trip/[tripId]/items — Public
 * POST /api/trip/[tripId]/items — Auth wajib
 *
 * GET  : Ambil semua item checklist logistik milik trip
 * POST : Tambah item baru ke checklist
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isNextResponse } from '@/src/lib/auth';
import { supabaseAdmin } from '@/src/lib/supabase';

// ── GET ───────────────────────────────────────────────────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const { tripId } = await params;

  try {
    const { data, error } = await supabaseAdmin
      .from('logistics_checklist')
      .select('id, category, item_name, is_checked, assigned_to, assigned_to_user')
      .eq('trip_id', tripId)
      .order('category')
      .order('item_name');

    if (error) throw error;

    const result = (data ?? []).map((item: any) => ({
      id: item.id,
      name: item.item_name,
      count: 1, // kolom belum ada di DB, default 1
      category: item.category,
      type: item.assigned_to ? 'Tim' : 'Pribadi',
      carriedBy: item.assigned_to_user ?? undefined,
      packed: item.is_checked,
    }));

    return NextResponse.json(result);
  } catch (err: any) {
    console.error('[GET /api/trip/[tripId]/items]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// ── POST ──────────────────────────────────────────────────────────────────────
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const auth = await requireAuth(req);
  if (isNextResponse(auth)) return auth;

  const { tripId } = await params;

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { name, count = 1, category, type, carriedBy } = body;

  if (!name || !category || !type) {
    return NextResponse.json(
      { error: 'name, category, dan type wajib diisi' },
      { status: 400 }
    );
  }

  try {
    const insertPayload: Record<string, any> = {
      trip_id: tripId,
      item_name: name,
      category,
      is_checked: false,
      assigned_to: type === 'Tim' ? (carriedBy ?? null) : null,
      assigned_to_user: type === 'Tim' ? (carriedBy ?? null) : null,
    };

    const { data, error } = await supabaseAdmin
      .from('logistics_checklist')
      .insert(insertPayload)
      .select('id, category, item_name, is_checked, assigned_to, assigned_to_user')
      .single();

    if (error || !data) throw error;

    return NextResponse.json(
      {
        id: data.id,
        name: data.item_name,
        count,
        category: data.category,
        type: data.assigned_to ? 'Tim' : 'Pribadi',
        carriedBy: data.assigned_to_user ?? undefined,
        packed: data.is_checked,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('[POST /api/trip/[tripId]/items]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
