import "server-only";
import { cookies } from "next/headers";
import { VISITOR_COOKIE } from "./visitor-cookie";

const UUID = /^[0-9a-f-]{36}$/i;

// 이 기기, 브라우저의 방문자 ID. proxy.ts가 처음 방문할 때 만든다
export async function visitorId(): Promise<string | null> {
  const value = (await cookies()).get(VISITOR_COOKIE)?.value;
  return value && UUID.test(value) ? value : null;
}
