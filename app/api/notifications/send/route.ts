/**
 * app/api/notifications/send/route.ts
 *
 * Endpoint utama untuk mengirim notifikasi.
 * Bisa dipanggil dari:
 *   - Server-side logic (trip reminder cron, safety alert, team invite)
 *   - Service lain di Next.js (bukan dari RN langsung)
 *
 * Untuk keamanan: hanya bisa diakses dengan INTERNAL_API_SECRET
 * (set di .env.local → INTERNAL_API_SECRET=xxx)
 *
 * Body (SendNotifRequest):
 * {
 *   userId: string           ← target user (UUID Supabase)
 *   kind: NotifKind
 *   title: string
 *   description: string
 *   body?: string            ← teks panjang (BigText Android)
 *   emoji?: string
 *   severity?: 'low' | 'medium' | 'high'
 *   category?: string        ← untuk filter di NotificationScreen
 *   mountainId?: string
 *   suggestedAction?: string
 *   actionsPayload?: object[]
 *   data?: Record<string, string>  ← data ekstra dikirim ke FCM data payload
 * }
 *
 * Untuk kirim ke BANYAK user sekaligus (team broadcast):
 * {
 *   userIds: string[]        ← ganti userId dengan userIds
 *   ... (field lain sama)
 * }
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendFCMToOne, sendFCMToMany, NotifKind } from '@/src/lib/fcm';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ─── Auth guard: internal secret ──────────────────────────────────────────────

function isAuthorized(req: NextRequest): boolean {
  const secret = req.headers.get('x-internal-secret');
  return secret === process.env.INTERNAL_API_SECRET;
}

// ─── Helper: simpan ke notifications_feed ─────────────────────────────────────

async function saveToFeed(params: {
  userId: string;
  kind: NotifKind;
  title: string;
  description: string;
  emoji?: string;
  severity?: string;
  category?: string;
  mountainId?: string;
  suggestedAction?: string;
  actionsPayload?: object[];
}) {
  const { error } = await supabase.from('notifications_feed').insert({
    user_id: params.userId,
    kind: params.kind,
    title: params.title,
    description: params.description,
    emoji: params.emoji ?? '🔔',
    severity: params.severity ?? 'low',
    category: params.category ?? null,
    mountain_id: params.mountainId ?? null,
    suggested_action: params.suggestedAction ?? null,
    actions_payload: params.actionsPayload ?? [],
    is_read: false,
    created_at: new Date().toISOString(),
  });

  if (error) {
    console.error('[send-notif] saveToFeed error:', error);
  }
}

// ─── POST handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const {
      userId,
      userIds,
      kind,
      title,
      description,
      body: longBody,
      emoji = '🔔',
      severity = 'low',
      category,
      mountainId,
      suggestedAction,
      actionsPayload,
      data: extraData = {},
    } = body;

    // Validasi field wajib
    if (!kind || !title || !description) {
      return NextResponse.json({ error: 'kind, title, description required' }, { status: 400 });
    }

    const isBroadcast = Array.isArray(userIds) && userIds.length > 0;
    const targetUserIds: string[] = isBroadcast ? userIds : [userId];

    // ganti baris 111–113
    if (!isBroadcast && !userId?.trim()) {
    return NextResponse.json({ error: 'userId or userIds required' }, { status: 400 });
    }
    if (targetUserIds.length === 0) {
    return NextResponse.json({ error: 'userId or userIds required' }, { status: 400 });
    }

    // ── 1. Ambil FCM tokens untuk semua target users ────────────────────────
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('id, fcm_token')
      .in('id', targetUserIds)
      .not('fcm_token', 'is', null);

    if (usersError) {
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }

    const validUsers = (usersData ?? []).filter(u => !!u.fcm_token);
    const fcmTokens = validUsers.map(u => u.fcm_token as string);

    // ── 2. Simpan ke notifications_feed untuk semua target users ───────────
    await Promise.all(
      targetUserIds.map(uid =>
        saveToFeed({ userId: uid, kind, title, description, emoji, severity, category, mountainId, suggestedAction, actionsPayload })
      )
    );

    // ── 3. Kirim FCM ────────────────────────────────────────────────────────
    let fcmResult: { successCount: number; failureCount: number; invalidTokens: string[] } = {
      successCount: 0,
      failureCount: 0,
      invalidTokens: [],
    };

    if (fcmTokens.length === 0) {
      console.warn('[send-notif] Tidak ada FCM token valid untuk target users');
    } else if (fcmTokens.length === 1) {
      const msgId = await sendFCMToOne({
        fcmToken: fcmTokens[0],
        kind,
        title,
        description,
        body: longBody,
        emoji,
        severity,
        data: {
          ...extraData,
          ...(mountainId ? { mountainId } : {}),
          ...(category ? { category } : {}),
        },
      });
      fcmResult.successCount = msgId ? 1 : 0;
      fcmResult.failureCount = msgId ? 0 : 1;
      if (!msgId) fcmResult.invalidTokens.push(fcmTokens[0]);
    } else {
      fcmResult = await sendFCMToMany({
        fcmTokens,
        kind,
        title,
        description,
        body: longBody,
        emoji,
        severity,
        data: {
          ...extraData,
          ...(mountainId ? { mountainId } : {}),
          ...(category ? { category } : {}),
        },
      });
    }

    // ── 4. Cleanup: hapus token yang tidak valid dari DB ────────────────────
    if (fcmResult.invalidTokens.length > 0) {
      console.warn(`[send-notif] Menghapus ${fcmResult.invalidTokens.length} invalid token(s) dari DB`);
      await supabase
        .from('users')
        .update({ fcm_token: null, fcm_updated_at: new Date().toISOString() })
        .in('fcm_token', fcmResult.invalidTokens);
    }

    return NextResponse.json({
      ok: true,
      saved: targetUserIds.length,
      fcm: {
        sent: fcmTokens.length,
        success: fcmResult.successCount,
        failed: fcmResult.failureCount,
      },
    });

  } catch (err) {
    console.error('[send-notif] Unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}