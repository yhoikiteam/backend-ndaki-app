import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/src/lib/supabase";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const { email, password } = body;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  return NextResponse.json({
    data,
    error,
  });
}