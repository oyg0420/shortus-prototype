import Link from "next/link";
import { Footer } from "@/ui/layout/Footer";

// 쇼더스 랜딩을 재현한 어두운 화면. 이 프로토타입에 없는 메뉴(사례, 요금제, 로그인 등)는 그리지 않는다
export default function LandingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="theme-dark flex min-h-full flex-1 flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-wrap items-center gap-8 px-4 sm:px-6">
          <Link href="/" className="text-xl font-black italic tracking-tight">
            Short<span className="text-brand">Us</span>
          </Link>
          <div className="flex-1" />
        </div>
      </header>
      {children}
      <Footer />
    </div>
  );
}
