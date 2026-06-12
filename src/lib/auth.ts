import { NextRequest, NextResponse } from 'next/server';
import { supabaseWithToken } from './supabase';

/**
 * Ambil dan verifikasi Bearer token dari header Authorization.
 * Return { userId, token } jika valid, atau NextResponse 401 jika tidak.
 */
export async function requireAuth(
  req: NextRequest
): Promise<{ userId: string; token: string } | NextResponse> {
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = supabaseWithToken(token);
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return { userId: user.id, token };
}

export function isNextResponse(val: unknown): val is NextResponse {
  return val instanceof NextResponse;
}
