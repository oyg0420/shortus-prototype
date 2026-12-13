import Link from "next/link";
import { Footer } from "@/ui/layout/Footer";

const NAV = ["사례", "작동 방식", "기능", "요금제", "FAQ"];

// 쇼더스 랜딩을 재현한 어두운 화면. 메뉴는 모양만 재현한다
export default function LandingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="theme-dark flex min-h-full flex-1 flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-wrap items-center gap-8 px-4 sm:px-6">
          <Link href="/" className="text-xl font-black italic tracking-tight">
            Short<span className="text-brand">Us</span>
          </Link>
          <nav className="hidden gap-7 text-[15px] text-mute lg:flex">
            {NAV.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </nav>
          <div className="flex-1" />
          <div className="hidden gap-1 text-xs text-dim sm:flex">
            <span className="rounded-md bg-panel-2 px-2 py-1 text-fg">KO</span>
            <span className="px-2 py-1">EN</span>
            <span className="px-2 py-1">JA</span>
          </div>
          <span className="text-[15px] text-mute">로그인</span>
          <a href="#start" className="rounded-full bg-hot-gradient px-5 py-2.5 text-sm font-bold text-white shadow-hot">
            무료로 시작
          </a>
        </div>
      </header>
      {children}
      <Footer />
    </div>
  );
}
