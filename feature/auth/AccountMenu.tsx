import Link from "next/link";
import { currentUser } from "@/lib/supabase/auth";
import { signOut } from "./actions";

// 헤더의 로그인 상태. 로그인했으면 이메일과 로그아웃, 아니면 로그인 링크
export async function AccountMenu() {
  const user = await currentUser();
  if (!user) {
    return (
      <Link href="/login" className="text-sm font-bold text-mute hover:text-fg">
        로그인
      </Link>
    );
  }
  return (
    <form action={signOut} className="flex items-center gap-2 text-sm">
      <span className="hidden max-w-40 truncate text-mute md:inline">{user.email}</span>
      <button type="submit" className="font-bold text-mute hover:text-fg">
        로그아웃
      </button>
    </form>
  );
}
