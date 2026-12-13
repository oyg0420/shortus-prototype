"use client";

import { useState } from "react";

type Variant = "A" | "B";

const VARIANTS: Record<Variant, { label: string; note: string }> = {
  A: { label: "A. 기존", note: "오른쪽 아래 작은 글자. 시청에 거의 방해가 되지 않아 지우지 않고 올리기 쉽습니다." },
  B: { label: "B. 신규", note: "화면 아래쪽 가운데, 크기와 진하기를 높였습니다. 내용은 가리지 않습니다." },
};

// 가설 1-1. 영상에 새기지 않고 화면 위에 겹쳐 같은 영상에서 비교한다
export function WatermarkPreview({ src }: { src: string }) {
  const [variant, setVariant] = useState<Variant>("B");

  return (
    <div className="flex flex-col gap-3">
      <div className="relative mx-auto aspect-[9/16] w-full max-w-[320px] overflow-hidden rounded-card bg-black">
        <video src={src} controls playsInline loop className="h-full w-full object-contain" />
        {variant === "A" ? (
          <span className="pointer-events-none absolute bottom-14 right-3 text-[10px] font-bold text-white/45">ShortUs</span>
        ) : (
          <span className="pointer-events-none absolute inset-x-0 bottom-[22%] text-center text-[28px] font-extrabold tracking-tight text-white/60 [text-shadow:0_2px_8px_rgb(0_0_0/0.5)]">
            Made with ShortUs
          </span>
        )}
      </div>

      <div role="tablist" className="mx-auto grid w-full max-w-[320px] grid-cols-2 rounded-full border border-line p-1">
        {(Object.keys(VARIANTS) as Variant[]).map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={variant === v}
            onClick={() => setVariant(v)}
            className={`h-9 rounded-full text-sm font-bold transition-colors ${variant === v ? "bg-panel-2 text-fg" : "text-mute"}`}
          >
            {VARIANTS[v].label}
          </button>
        ))}
      </div>
      <p className="mx-auto max-w-[320px] text-center text-sm text-mute">{VARIANTS[variant].note}</p>
    </div>
  );
}
