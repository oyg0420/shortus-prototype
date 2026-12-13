import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { ADMIN_COOKIE } from "./admin-cookie";

const digest = (v: string) => createHash("sha256").update(v).digest();

// /admin 토글을 바꿀 수 있는지. 보기는 누구나, 바꾸기는 /admin?key= 링크로 들어온 브라우저만
export async function isAdmin() {
  const key = process.env.ADMIN_KEY;
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!key || !value) return false;
  return timingSafeEqual(digest(key), digest(value));
}
