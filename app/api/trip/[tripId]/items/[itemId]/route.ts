/**
 * PATCH  /api/trip/[tripId]/items/[itemId] — Auth wajib
 * DELETE /api/trip/[tripId]/items/[itemId] — Auth wajib
 *
 * PATCH  : Edit item (nama, kategori, type, packed, carriedBy)
 * DELETE : Hapus item dari checklist
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isNextResponse } from '@/src/lib/auth';
import { supabaseAdmin } from '@/src/lib/supabase';

// ── PATCH ─────────────────────────────────────────────────────────────────────
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string; itemId: string }> }
) {
  const auth = await requireAuth(req);
  if (isNextResponse(auth)) return auth;

  const { tripId, itemId } = await params;

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { packed, name, category, type, carriedBy } = body;

  // Minimal satu field harus ada
  if (
    packed === undefined &&
    name === undefined &&
    category === undefined &&
    type === undefined &&
    carriedBy === undefined
  ) {
    return NextResponse.json(
      { error: 'Minimal satu field harus diisi' },
      { status: 400 }
    );
  }

  try {
    const updatePayload: Record<string, any> = {};

    if (packed !== undefined) updatePayload.is_checked = packed;
    if (name !== undefined) updatePayload.item_name = name;
    if (category !== undefined) updatePayload.category = category;

    if (type !== undefined) {
      if (type === 'Pribadi') {
        updatePayload.assigned_to = null;
        updatePayload.assigned_to_user = null;
      } else if (type === 'Tim' && carriedBy) {
        updatePayload.assigned_to = carriedBy;
        updatePayload.assigned_to_user = carriedBy;
      }
    } else if (carriedBy !== undefined) {
      updatePayload.assigned_to = carriedBy;
      updatePayload.assigned_to_user = carriedBy;
    }

    const { data, error } = await supabaseAdmin
      .from('logistics_checklist')
      .update(updatePayload)
      .eq('id', itemId)
      .eq('trip_id', tripId)
      .select('id, category, item_name, is_checked, assigned_to, assigned_to_user')
      .single();

    if (error || !data) throw error ?? new Error('Item tidak ditemukan');

    return NextResponse.json({
      id: data.id,
      name: data.item_name,
      category: data.category,
      type: data.assigned_to ? 'Tim' : 'Pribadi',
      carriedBy: data.assigned_to_user ?? undefined,
      packed: data.is_checked,
    });
  } catch (err: any) {
    console.error('[PATCH /api/trip/[tripId]/items/[itemId]]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string; itemId: string }> }
) {
  const auth = await requireAuth(req);
  if (isNextResponse(auth)) return auth;

  const { tripId, itemId } = await params;

  try {
    const { error } = await supabaseAdmin
      .from('logistics_checklist')
      .delete()
      .eq('id', itemId)
      .eq('trip_id', tripId);

    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('[DELETE /api/trip/[tripId]/items/[itemId]]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
