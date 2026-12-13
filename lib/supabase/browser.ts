import { createBrowserClient as createSsrBrowserClient } from "@supabase/ssr";

// 브라우저 클라이언트. 매직 링크 메일을 보낼 때만 쓴다
export function createBrowserClient() {
  return createSsrBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}
