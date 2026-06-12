import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;

// Admin client — untuk operasi server-side (tidak dibatasi RLS)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false },
});

// Anon client — untuk membuat client dengan user token
export const supabaseAnon = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

// 💡 ALIAS UNTUK MEMPERBAIKI ERROR IMPORT:
// Menghubungkan export 'supabase' ke 'supabaseAnon' agar route auth lama tidak error
export const supabase = supabaseAnon;

/**
 * Buat Supabase client yang menggunakan user Bearer token.
 * Dipakai di route yang memerlukan auth (verifikasi user via JWT Supabase).
 */
export function supabaseWithToken(token: string) {
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
}