/**
 * lib/firebase-admin.ts
 *
 * Inisialisasi Firebase Admin SDK — singleton pattern agar tidak re-init
 * di setiap hot-reload Next.js.
 *
 * Setup:
 * 1. Buka Firebase Console → Project Settings → Service Accounts
 * 2. Klik "Generate new private key" → download JSON
 * 3. Isi .env.local dengan nilai dari JSON tersebut (lihat .env.example di bawah)
 *
 * .env.local yang dibutuhkan:
 * FIREBASE_PROJECT_ID=your-project-id
 * FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
 * FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
 *
 * PENTING: FIREBASE_PRIVATE_KEY harus dibungkus tanda kutip ganda di .env.local
 * karena mengandung newline (\n). Kalau di Vercel/Railway, paste as-is di env var UI.
 */

import { initializeApp, getApps, getApp, cert, App } from 'firebase-admin/app';
import { getMessaging, Messaging } from 'firebase-admin/messaging';

// Cegah re-initialize di Next.js hot reload / edge runtime
const getFirebaseAdmin = (): App => {
  if (getApps().length > 0) {
    return getApp();
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY; // Diubah ke let agar bisa disanitasi

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      '[firebase-admin] Missing env vars: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY'
    );
  }

  // 💡 FIX: Bersihkan tanda kutip nyasar (" atau ') di awal/akhir string akibat pembacaan file .env yang mentah
  privateKey = privateKey.trim().replace(/^["']|["']$/g, '');

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      // Next.js membaca \n sebagai literal "\\n" — replace untuk fix newline asli OpenSSL
      privateKey: privateKey.replace(/\\n/g, '\n'),
    }),
  });
};

export const firebaseAdmin = getFirebaseAdmin();
export const fcmMessaging: Messaging = getMessaging(firebaseAdmin);