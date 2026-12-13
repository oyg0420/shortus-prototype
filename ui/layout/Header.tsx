import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/ui/Button";
import { GITHUB_URL } from "@/ui/layout/links";

// account: 로그인 상태 영역. ui는 인증을 모르므로 바깥(app/layout)에서 넣는다
export function Header({ account }: { account?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-wrap items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-black italic tracking-tight">
            Short<span className="text-brand">Us</span>
          </span>
          <span className="rounded-md bg-brand-soft px-1.5 py-0.5 text-xs font-semibold text-brand">개선 실험</span>
        </Link>
        <div className="flex-1" />
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hidden text-sm text-mute hover:text-fg sm:block">
          GitHub
        </a>
        {account}
        <ButtonLink href="/" size="sm">
          새로 만들기
        </ButtonLink>
      </div>
    </header>
  );
}
