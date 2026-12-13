"use client";

import { useState } from "react";
import { ShortUsMark } from "./ShortUsMark";

type Variant = "A" | "B";

const VARIANTS: Record<Variant, { label: string; note: string }> = {
  A: { label: "A. 기존", note: "오른쪽 아래 작은 워터마크. 시청에 거의 방해가 되지 않아 지우지 않고 올리기 쉽습니다." },
  B: { label: "B. 신규", note: "같은 워터마크를 화면 아래쪽 가운데로 옮기고 크기를 키웠습니다. 내용은 가리지 않습니다." },
};

// 가설 1-1. 영상에 새기지 않고 화면 위에 겹쳐 같은 영상에서 비교한다
export function WatermarkPreview({ videoId, shorts }: { videoId: string; shorts: boolean }) {
  const [variant, setVariant] = useState<Variant>("B");
  const vertical = shorts;

  return (
    <div className="flex flex-col gap-3">
      <div
        className={`relative mx-auto w-full max-w-[320px] overflow-hidden rounded-card bg-black ${vertical ? "aspect-[9/16]" : "aspect-video"}`}
      >
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&rel=0`}
          title="유튜브 영상"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
        {variant === "A" ? (
          <ShortUsMark className="pointer-events-none absolute bottom-14 right-3 text-[14px] opacity-80" />
        ) : (
          <ShortUsMark
            className={`pointer-events-none absolute bottom-[20%] left-1/2 -translate-x-1/2 opacity-90 ${vertical ? "text-[44px]" : "text-[28px]"}`}
          />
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
