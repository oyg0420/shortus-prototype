// 쇼더스 무료 영상의 워터마크를 다시 그린 것. 빨간 아이콘(흰 S) 아래에 "Short" 흰 글씨, "Us" 빨간 글씨.
// 크기는 font-size 하나로 정한다. 아이콘과 글자가 em 단위라 함께 커진다
export function ShortUsMark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex flex-col items-center leading-none [filter:drop-shadow(0_1px_3px_rgb(0_0_0/0.45))] ${className}`}>
      <svg viewBox="0 0 40 44" aria-hidden className="h-[1.5em] w-auto">
        <rect x="5" y="6" width="30" height="32" rx="10" transform="rotate(-12 20 22)" className="fill-brand" />
        <text
          x="20"
          y="31"
          textAnchor="middle"
          className="fill-white"
          style={{ font: "italic 900 22px var(--font-sans)" }}
        >
          S
        </text>
      </svg>
      <span className="mt-[0.15em] text-[0.62em] font-black italic tracking-tight">
        <span className="text-white">Short</span>
        <span className="text-brand">Us</span>
      </span>
    </span>
  );
}
