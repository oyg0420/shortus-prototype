import { PhoneFrame } from "@/ui/PhoneFrame";
import { ShortUsMark } from "./ShortUsMark";

export type WatermarkVariant = "A" | "B";

export const WATERMARK_NOTES: Record<WatermarkVariant, string> = {
  A: "지금 쇼더스처럼 영상 오른쪽 위에 작게 넣습니다. 시청에 거의 방해가 되지 않아 지우지 않고 올리기 쉽습니다.",
  B: "같은 워터마크를 영상 가운데 아래로 옮기고 크기를 키웠습니다. 내용은 가리지 않습니다.",
};

// 쇼더스 결과 화면처럼 위에 제목, 가운데 영상을 둔 쇼츠 미리보기. 가설 1-1의 워터마크를 영상 위에 겹친다
export function ShortsPreview({
  videoId,
  shorts,
  title,
  variant,
}: {
  videoId: string;
  shorts: boolean;
  title: string;
  variant: WatermarkVariant;
}) {
  const player = (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&rel=0`}
      title="유튜브 영상"
      allow="autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
      className="h-full w-full"
    />
  );
  // A는 지금 쇼더스처럼 영상 위에서 살짝 아래, 오른쪽에서 살짝 안쪽에 작게(투명도 0.7). B는 쇼츠 화면 아래쪽 가운데에 크게
  const smallMark = <ShortUsMark className="pointer-events-none absolute right-[6%] top-[9%] z-10 text-[13px] opacity-70" />;
  const bigMark = (
    <ShortUsMark
      className={`pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 text-[44px] opacity-90 ${shorts ? "bottom-[22%]" : "bottom-[9%]"}`}
    />
  );

  if (shorts) {
    // 세로 영상은 화면을 꽉 채우고 제목을 위에 얹는다
    return (
      <PhoneFrame>
        {player}
        {variant === "A" ? smallMark : bigMark}
        <p className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 to-transparent px-5 pb-10 pt-6 text-center text-xl font-black leading-snug text-white">
          {title}
        </p>
      </PhoneFrame>
    );
  }

  // 가로 영상은 쇼더스처럼 위에 제목 띠, 가운데 영상. 쇼츠 결과물은 9:16 화면 전체라 B는 아래 띠에 놓는다
  return (
    <PhoneFrame className="flex flex-col">
      {variant === "B" && bigMark}
      <div className="flex flex-[1.1] items-end justify-center px-5 pb-4 text-center text-[22px] font-black leading-snug text-white">
        {title}
      </div>
      <div className="relative aspect-video w-full">
        {player}
        {variant === "A" && smallMark}
      </div>
      <div className="flex-1" />
    </PhoneFrame>
  );
}

export function WatermarkToggle({ value, onChange }: { value: WatermarkVariant; onChange: (v: WatermarkVariant) => void }) {
  return (
    <div className="mx-auto w-full max-w-[340px]">
      <p className="mb-2 text-center text-xs font-bold text-mute">워터마크 (가설 1-1)</p>
      <div role="tablist" className="grid grid-cols-2 rounded-full border border-line bg-panel p-1">
        {(["A", "B"] as const).map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={value === v}
            onClick={() => onChange(v)}
            className={`h-9 rounded-full text-sm font-bold transition-colors ${value === v ? "bg-fg text-white" : "text-mute"}`}
          >
            {v === "A" ? "A. 기존" : "B. 신규"}
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-xs text-mute">{WATERMARK_NOTES[value]}</p>
    </div>
  );
}
