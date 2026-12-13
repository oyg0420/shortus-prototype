import { createClient } from "@supabase/supabase-js";

// publishable 키 클라이언트. 서버가 발급한 서명 URL로 업로드할 때만 쓴다
export function createBrowserClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false },
  });
}
