import "server-only";
import { createServerClient as createSsrClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 로그인 세션(쿠키)을 읽는 서버 클라이언트. publishable 키라 RLS를 따른다.
// 작업 저장 같은 쓰기는 secret 키 클라이언트(server.ts)로 하고, 이 클라이언트로는 누가 로그인했는지만 본다
export async function createAuthClient() {
  const cookieStore = await cookies();
  return createSsrClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Component에서 불린 경우. 세션 갱신은 proxy.ts가 맡는다
        }
      },
    },
  });
}

export async function currentUser() {
  const { data } = await (await createAuthClient()).auth.getUser();
  return data.user;
}
