import "server-only";
import { createClient } from "@supabase/supabase-js";

// secret 키 클라이언트. RLS를 건너뛰므로 서버 코드에서만 쓴다
export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase 환경 변수가 없습니다.");
  return createClient(url, key, { auth: { persistSession: false } });
}

export const VIDEO_BUCKET = "videos";
