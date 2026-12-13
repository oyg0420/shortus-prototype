import Link from "next/link";

const MENU = [
  { label: "내 숏폼", href: "/" },
  { label: "쇼핑 쇼츠", badge: "NEW" },
  { label: "카드뉴스" },
  { label: "라이브러리" },
  { label: "채널·발행", count: 4 },
  { label: "소재 찾기" },
  { label: "음악 만들기" },
];

const SUB_MENU = [{ label: "구독/결제", active: true }, { label: "API & MCP" }, { label: "도움말" }, { label: "문의하기" }];

// 쇼더스 로그인 후 앱 화면(어두운 사이드바)을 재현한다. 메뉴는 모양만 재현한다
export default function StudioLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="theme-dark flex min-h-full flex-1">
      <aside className="hidden w-[250px] shrink-0 flex-col border-r border-line bg-panel px-4 py-6 lg:flex">
        <Link href="/" className="px-2">
          <span className="text-xl font-black italic tracking-tight">
            Short<span className="text-brand">Us</span>
          </span>
          <span className="block text-[11px] font-bold text-mute">AI SHORTS STUDIO</span>
        </Link>
        <nav className="mt-8 flex flex-col gap-1">
          {MENU.map((m) =>
            m.href ? (
              <Link key={m.label} href={m.href} className="flex items-center justify-between rounded-xl px-3 py-3 text-[17px] text-fg hover:bg-panel-2">
                {m.label}
              </Link>
            ) : (
              <span key={m.label} className="flex items-center justify-between rounded-xl px-3 py-3 text-[17px] text-fg">
                {m.label}
                {m.badge && <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">{m.badge}</span>}
                {m.count && <span className="grid size-6 place-items-center rounded-full bg-brand text-xs font-bold text-white">{m.count}</span>}
              </span>
            ),
          )}
        </nav>
        <div className="mt-6 rounded-xl border border-line p-3">
          <p className="text-xs text-mute">크레딧</p>
          <p className="mt-1 text-lg font-bold">27 남음</p>
          <div className="mt-2 h-1 rounded-full bg-panel-2">
            <div className="h-full w-[46%] rounded-full bg-brand" />
          </div>
          <p className="mt-2 text-xs text-mute">사용 23 / 50 · 1월 1일 리셋</p>
        </div>
        <nav className="mt-4 flex flex-col gap-1 text-[15px]">
          {SUB_MENU.map((m) => (
            <span key={m.label} className={`rounded-xl px-3 py-2.5 ${m.active ? "bg-panel-2 text-fg" : "text-mute"}`}>
              {m.label}
            </span>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-10">{children}</main>
    </div>
  );
}
