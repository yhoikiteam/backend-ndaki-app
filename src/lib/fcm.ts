/**
 * lib/fcm.ts
 *
 * Helper untuk kirim FCM notification dari Next.js backend.
 * Semua fungsi ini dipanggil dari API route, BUKAN dari client.
 *
 * Tipe notifikasi yang didukung (sesuai NotificationService.ts di RN):
 *   - 'danger'     → safety alert (anggota keluar jalur, cuaca buruk)
 *   - 'team'       → undangan tim / join request
 *   - 'success'    → trip reminder, konfirmasi
 *   - 'info'       → info umum
 *   - 'ai_insight' → AI insight background
 */

import { fcmMessaging } from './firebase-admin';
import { Message, MulticastMessage, SendResponse } from 'firebase-admin/messaging';

// ─── Types ────────────────────────────────────────────────────────────────────

export type NotifKind =
  | 'danger' | 'team' | 'success' | 'info' | 'ai_insight'
  | 'join_request' | 'join_approved' | 'join_rejected'
  | (string & {});

export interface SendNotifPayload {
  /** FCM token penerima (satu device) */
  fcmToken: string;

  /** Disimpan ke notifications_feed.kind */
  kind: NotifKind;

  title: string;
  description: string;

  /** Body panjang (untuk BigText style di Android) */
  body?: string;

  /** Emoji untuk kolom notifications_feed.emoji */
  emoji?: string;

  /** low | medium | high — menentukan Android importance */
  severity?: 'low' | 'medium' | 'high';

  /** Data ekstra (tripId, memberId, dll) — diterima di RN onMessage */
  data?: Record<string, string>;
}

export interface SendMulticastPayload extends Omit<SendNotifPayload, 'fcmToken'> {
  fcmTokens: string[];
}

// ─── Android priority map ──────────────────────────────────────────────────────

const androidPriority = (severity: SendNotifPayload['severity']) => {
  if (severity === 'high') return 'high' as const;
  return 'normal' as const;
};

// ─── Single send ──────────────────────────────────────────────────────────────

/**
 * Kirim notifikasi ke SATU user (satu FCM token).
 * Returns: FCM message ID jika sukses, null jika gagal.
 */
export async function sendFCMToOne(payload: SendNotifPayload): Promise<string | null> {
  const {
    fcmToken, kind, title, description, body,
    emoji = '🔔', severity = 'low', data = {},
  } = payload;

  const message: Message = {
    token: fcmToken,

    // Notification: muncul di system tray saat app background/killed
    notification: {
      title: `${emoji} ${title}`,
      body: description,
    },

    // Data: selalu diterima di onMessage handler RN (foreground + background)
    data: {
      kind,
      title,
      description,
      body: body ?? '',
      emoji,
      severity: severity ?? 'low',
      openNotifPopup: 'true',   // trigger navigate ke NotificationScreen di RN
      ...data,
    },

    android: {
      priority: androidPriority(severity),
      notification: {
        channelId: 'ndaki-main',
        // Jika body panjang tersedia → BigText style
        ...(body ? { body } : {}),
        clickAction: 'FLUTTER_NOTIFICATION_CLICK', // compatible dgn RN notifee
      },
    },
  };

  try {
    const msgId = await fcmMessaging.send(message);
    console.log(`[FCM] Sent to ${fcmToken.slice(0, 20)}... → ${msgId}`);
    return msgId;
  } catch (err: any) {
    // Token tidak valid / tidak terdaftar → hapus dari DB (caller yang handle)
    if (
      err?.errorInfo?.code === 'messaging/invalid-registration-token' ||
      err?.errorInfo?.code === 'messaging/registration-token-not-registered'
    ) {
      console.warn(`[FCM] Token expired/invalid: ${fcmToken.slice(0, 20)}...`);
      return null;
    }
    console.error('[FCM] sendFCMToOne error:', err?.errorInfo ?? err);
    throw err;
  }
}

// ─── Multicast send ───────────────────────────────────────────────────────────

/**
 * Kirim notifikasi ke BANYAK user sekaligus (maks 500 token per batch — limit FCM).
 * Cocok untuk: safety broadcast ke seluruh anggota tim.
 */
export async function sendFCMToMany(payload: SendMulticastPayload): Promise<{
  successCount: number;
  failureCount: number;
  invalidTokens: string[];
}> {
  const {
    fcmTokens, kind, title, description, body,
    emoji = '🔔', severity = 'low', data = {},
  } = payload;

  if (fcmTokens.length === 0) {
    return { successCount: 0, failureCount: 0, invalidTokens: [] };
  }

  // FCM multicast: maks 500 token
  const chunks: string[][] = [];
  for (let i = 0; i < fcmTokens.length; i += 500) {
    chunks.push(fcmTokens.slice(i, i + 500));
  }

  let successCount = 0;
  let failureCount = 0;
  const invalidTokens: string[] = [];

  for (const chunk of chunks) {
    const message: MulticastMessage = {
      tokens: chunk,
      notification: {
        title: `${emoji} ${title}`,
        body: description,
      },
      data: {
        kind,
        title,
        description,
        body: body ?? '',
        emoji,
        severity: severity ?? 'low',
        openNotifPopup: 'true',
        ...data,
      },
      android: {
        priority: androidPriority(severity),
        notification: {
          channelId: 'ndaki-main',
          ...(body ? { body } : {}),
        },
      },
    };

    const response = await fcmMessaging.sendEachForMulticast(message);
    successCount += response.successCount;
    failureCount += response.failureCount;

    response.responses.forEach((r: SendResponse, idx: number) => {
      if (!r.success && (
        r.error?.code === 'messaging/invalid-registration-token' ||
        r.error?.code === 'messaging/registration-token-not-registered'
      )) {
        invalidTokens.push(chunk[idx]);
      }
    });
  }

  console.log(`[FCM] Multicast: ${successCount} ok, ${failureCount} fail, ${invalidTokens.length} invalid tokens`);
  return { successCount, failureCount, invalidTokens };
}