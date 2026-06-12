// app/api/trip/[tripId]/route.ts
// DELETE /api/trip/:tripId
// Hanya ketua (trips.leader_id = user.id) yang boleh hapus trip.

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, supabaseWithToken } from '@/src/lib/supabase';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }, // Menggunakan Promise sesuai standar Next.js terbaru
) {
  // ── 0. Unwrap params dengan await ─────────────────────────────────────────
  const { tripId } = await params;

  // ── 1. Auth ──────────────────────────────────────────────────────────────
  const authHeader = req.headers.get('authorization') ?? '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: Missing token' }, { status: 401 });
  }

  // Verifikasi token → dapat user (pakai supabaseWithToken agar JWT divalidasi)
  const { data: { user }, error: authErr } = await supabaseWithToken(token).auth.getUser();
  if (authErr || !user) {
    return NextResponse.json({ error: 'Token tidak valid' }, { status: 401 });
  }

  // Operasi DB selanjutnya pakai supabaseAdmin (bypass RLS, lebih aman di server)
  const supabase = supabaseAdmin;

  try {
    // ── 2 & 3. Cek eksistensi Trip dan Validasi Hak Akses (Leader) ───────────
    const { data: trip, error: tripErr } = await supabase
      .from('trips')
      .select('id, leader_id, trip_name')
      .eq('id', tripId)
      .single();

    if (tripErr || !trip) {
      // Sudah tidak ada → anggap sukses (idempoten)
      return NextResponse.json(
        { success: true, message: 'Trip tidak ditemukan (sudah dihapus)' }, 
        { status: 200 }
      );
    }

    // Validasi: Apakah user yang menembak API adalah pembuat/ketua trip?
    if (trip.leader_id !== user.id) {
      return NextResponse.json(
        { error: 'Hanya ketua tim (leader) yang bisa menghapus trip' },
        { status: 403 },
      );
    }

    // ── 4 & 5. Eksekusi Penghapusan Utama ────────────────────────────────────
    // Karena level database Supabase sudah dipasang ON DELETE CASCADE untuk:
    //   - public.logistics_checklist
    //   - public.tracking_sessions
    //   - public.trip_join_requests
    //   - public.trip_members
    // Serta ON DELETE SET NULL untuk public.payments.
    // Maka kita HANYA perlu menghapus baris utama di tabel 'trips'.
    const { error: deleteErr } = await supabase
      .from('trips')
      .delete()
      .eq('id', tripId);

    if (deleteErr) {
      console.error('[DELETE /api/trip] Gagal mengeksekusi penghapusan trips:', deleteErr);
      return NextResponse.json(
        { error: 'Gagal menghapus trip utama karena kendala internal database' }, 
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        success: true, 
        message: `Trip "${trip.trip_name}" beserta seluruh data logistik, sesi tracking, dan keanggotaan terkait berhasil dihapus total.` 
      },
      { status: 200 },
    );

  } catch (err) {
    console.error('[DELETE /api/trip] Unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}