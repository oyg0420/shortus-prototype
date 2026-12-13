// 로그인 뒤 돌아갈 경로. 우리 사이트 안의 경로만 받는다(열린 리다이렉트 방지)
export function safeNext(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/";
  return next;
}
