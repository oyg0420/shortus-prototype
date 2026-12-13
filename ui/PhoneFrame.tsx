import type { ReactNode } from "react";

// 쇼츠 화면처럼 보이는 9:16 틀. 제작 중 화면과 결과 화면이 같이 쓴다
export function PhoneFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-[28px] bg-frame shadow-[0_20px_60px_-20px_rgb(0_0_0/0.45)] ring-[6px] ring-frame ${className}`}
    >
      {children}
    </div>
  );
}
