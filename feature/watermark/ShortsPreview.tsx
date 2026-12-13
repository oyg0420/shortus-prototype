import type { TitlePair, Variant } from "@/feature/jobs/types";
import { IconBack, IconBookmark, IconComment, IconLike, IconMore, IconRemix, IconSearch, IconShare, IconYoutube } from "@/ui/icons";
import { ShortUsMark } from "./ShortUsMark";

// 쇼더스 결과 화면의 휴대폰 미리보기. 위에 제목 두 줄, 가운데 영상(30초 구간), 아래 자막.
// 가설 1-1: A는 지금처럼 영상 위에서 살짝 아래, 오른쪽에서 살짝 안쪽에 작게(투명도 0.7), B는 화면 아래쪽 가운데에 크게
export function ShortsPreview({
  videoId,
  shorts,
  start,
  end,
  title,
  caption,
  watermark,
}: {
  videoId: string;
  shorts: boolean;
  start: number;
  end: number;
  title: TitlePair;
  caption: string;
  watermark: Variant;
}) {
  const src = `https://www.youtube-nocookie.com/embed/${videoId}?start=${start}&end=${end}&playsinline=1&rel=0&modestbranding=1`;
  const side = [
    { icon: <IconLike />, label: "좋아요" },
    { icon: <IconShare />, label: "공유" },
    { icon: <IconBookmark />, label: "저장" },
    { icon: <IconComment />, label: "댓글" },
    { icon: <IconRemix />, label: "리믹스" },
  ];

  return (
    <div className="mx-auto w-full max-w-[360px] rounded-[40px] bg-frame p-3 shadow-[0_24px_60px_-24px_rgb(0_0_0/0.5)]">
      <div className="relative flex aspect-[9/16] flex-col overflow-hidden rounded-[30px] bg-black text-white">
        <div className="flex items-center justify-between px-4 pt-4 text-xl">
          <IconBack />
          <span className="flex gap-4">
            <IconSearch />
            <IconMore />
          </span>
        </div>

        <div className={`flex flex-col items-center justify-end px-5 text-center ${shorts ? "h-[22%]" : "h-[25%]"}`}>
          <p className="text-[15px] font-bold leading-tight">{title.top}</p>
          <p className="mt-1 text-[25px] font-black leading-tight">{title.main}</p>
        </div>

        <div className={`relative mt-3 w-full ${shorts ? "flex-1" : "aspect-video"}`}>
          <iframe src={src} title="쇼츠 미리보기" allow="autoplay; encrypted-media" allowFullScreen className="h-full w-full" />
          {watermark === "A" && (
            <ShortUsMark className="pointer-events-none absolute right-[6%] top-[9%] z-10 text-[12px] opacity-70" />
          )}
        </div>

        {!shorts && <p className="mt-4 px-6 text-center text-[19px] font-black leading-snug">{caption}</p>}

        {watermark === "B" && (
          <ShortUsMark className="pointer-events-none absolute bottom-[19%] left-1/2 z-10 -translate-x-1/2 text-[40px] opacity-90" />
        )}

        <div className="pointer-events-none absolute bottom-[14%] right-2 flex flex-col items-center gap-3 text-[22px]">
          {side.map((s) => (
            <span key={s.label} className="flex flex-col items-center">
              {s.icon}
              <span className="mt-0.5 text-[10px]">{s.label}</span>
            </span>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-4 bottom-12">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="size-6 rounded-full bg-white" />
            @내채널
            <span className="rounded-full bg-white px-2.5 py-1 text-[10px] text-black">구독</span>
          </div>
          <p className="mt-2 truncate text-xs">{title.main}</p>
          <div className="mt-3 h-0.5 rounded-full bg-white/25">
            <div className="h-full w-[14%] rounded-full bg-white" />
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-3 flex justify-center">
          <span className="flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-xs text-white/80">
            <span className="text-sm text-white/70">
              <IconYoutube />
            </span>
            유튜브 화면 · 바꾸기
          </span>
        </div>
      </div>
    </div>
  );
}

// 후보 썸네일. 유튜브가 영상 25, 50, 75% 지점으로 만들어 둔 1, 2, 3번 이미지를 쓴다
export function CandidateThumb({
  videoId,
  index,
  title,
  active,
  onClick,
}: {
  videoId: string;
  index: number;
  title: TitlePair;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-1.5">
      <span className={`block rounded-[16px] p-[3px] ${active ? "bg-brand" : "bg-transparent"}`}>
        <span className="relative flex aspect-[9/16] w-[72px] flex-col overflow-hidden rounded-[13px] bg-black">
          <span className="px-1 pt-2 text-center text-[6px] font-bold leading-tight text-white">{title.top}</span>
          <span className="px-1 text-center text-[8px] font-black leading-tight text-white">{title.main}</span>
          <span
            className="mt-1 aspect-video w-full bg-cover bg-center"
            style={{ backgroundImage: `url(https://i.ytimg.com/vi/${videoId}/${index + 1}.jpg)` }}
          />
        </span>
      </span>
      <span className={`text-sm ${active ? "font-bold text-fg" : "text-mute"}`}>후보 {index + 1}</span>
    </button>
  );
}
