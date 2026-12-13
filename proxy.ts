import { NextResponse, type NextRequest } from "next/server";
import { VISITOR_COOKIE } from "@/feature/experiments/visitor-cookie";

// 로그인 대신 기기와 브라우저마다 방문자 ID 쿠키를 하나 둔다. A/B 그룹과 행동 기록이 이 ID를 쓴다
export function proxy(request: NextRequest) {
  if (request.cookies.has(VISITOR_COOKIE)) return NextResponse.next();

  const id = crypto.randomUUID();
  // 같은 요청의 서버 컴포넌트, 라우트도 새 ID를 보게 요청 쿠키에도 넣는다
  request.cookies.set(VISITOR_COOKIE, id);
  const response = NextResponse.next({ request });
  response.cookies.set(VISITOR_COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
