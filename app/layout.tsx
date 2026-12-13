import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header } from "@/ui/layout/Header";
import { Footer } from "@/ui/layout/Footer";
import { AccountMenu } from "@/feature/auth/AccountMenu";
import "./globals.css";

const pretendard = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ShortUs 개선 실험",
  description: "쇼더스 제품 개선 가설을 확인하는 프로토타입입니다.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <Header account={<AccountMenu />} />
        {children}
        <Footer />
      </body>
    </html>
  );
}
