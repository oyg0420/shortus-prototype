import type { ReactNode } from "react";

// 헤더와 푸터 사이의 본문. 모든 페이지가 같은 폭과 여백을 쓰게 한다
export function Body({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <main className={`mx-auto w-full max-w-wrap flex-1 px-4 py-10 sm:px-6 sm:py-14 ${className}`}>{children}</main>;
}
