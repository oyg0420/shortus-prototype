import Link from "next/link";

// 쇼더스 로그인 후 앱 화면(어두운 사이드바)을 재현한다. 이 프로토타입에 없는 메뉴는 그리지 않는다
export default function StudioLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="theme-dark flex min-h-full flex-1">
      <aside className="hidden w-[230px] shrink-0 flex-col border-r border-line bg-panel px-4 py-6 lg:flex">
        <Link href="/" className="px-2">
          <span className="text-xl font-black italic tracking-tight">
            Short<span className="text-brand">Us</span>
          </span>
          <span className="block text-[11px] font-bold text-mute">AI SHORTS STUDIO</span>
        </Link>
        <nav className="mt-8 flex flex-col gap-1 text-[16px]">
          <Link href="/" className="rounded-xl px-3 py-3 text-mute hover:bg-panel-2 hover:text-fg">
            새 숏폼 만들기
          </Link>
          <span className="rounded-xl bg-panel-2 px-3 py-3 text-fg">구독/결제</span>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-10">{children}</main>
    </div>
  );
}
