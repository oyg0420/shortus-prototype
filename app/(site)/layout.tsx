import { Header } from "@/ui/layout/Header";
import { Footer } from "@/ui/layout/Footer";

// 밝은 서비스 화면(제작, 결과, 로그인, 관리자)
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
