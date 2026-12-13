"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { titleFor, type Job, type JobResult, type Variants } from "@/feature/jobs/types";
import { CandidateThumb, ShortsPreview } from "@/feature/watermark/ShortsPreview";
import { track } from "@/feature/experiments/track";
import { IconCheckCircle, IconDownload, IconGift, IconPlus, IconStamp } from "@/ui/icons";

// 이 프로토타입에서 동작하는 Pro 기능은 가설 1-1의 측정 지점인 워터마크 없이 저장 하나다
const PRO_FEATURES = [
  { key: "watermark", icon: <IconStamp />, name: "워터마크 없이 저장", text: "쇼더스 워터마크 없이 내 로고를 넣어요" },
];

function formatDate(iso: string) {
  const d = new Date(iso);
  const h = d.getHours();
  const ampm = h < 12 ? "오전" : "오후";
  const hh = String(h % 12 === 0 ? 12 : h % 12).padStart(2, "0");
  return `${d.getMonth() + 1}. ${d.getDate()}. ${ampm} ${hh}:${String(d.getMinutes()).padStart(2, "0")}`;
}

// 쇼더스 결과 화면 재현. 사용자는 자기 그룹(variants)의 화면만 본다. 비교는 /admin에서 한다
export function ResultView({
  job,
  result,
  videoId,
  shorts,
  sourceTitle,
  variants,
  preview,
}: {
  job: Job;
  result: JobResult;
  videoId: string;
  shorts: boolean;
  sourceTitle: string;
  variants: Partial<Variants>;
  preview: boolean;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [rating, setRating] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>("자동 제작이 끝났습니다");
  const [promoOpen, setPromoOpen] = useState(true);
  const started = useRef(false);

  const candidate = result.candidates[index];
  const title = titleFor(candidate, variants);
  const pricing = `/pricing?job=${job.id}`;

  // 미리보기(관리자가 그룹을 바꿔 보는 화면)는 지표에 넣지 않는다
  const log = (name: Parameters<typeof track>[0], value?: number) => {
    if (!preview) track(name, job.id, value);
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    log("result_view");
  });

  function onDownload() {
    log("download_click");
    setToast("프로토타입이라 실제 파일은 내려받지 않습니다. 저장 클릭은 기록했습니다.");
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[360px_1fr]">
      <div>
        <ShortsPreview
          videoId={videoId}
          shorts={shorts}
          start={candidate.start}
          end={candidate.end}
          title={title}
          caption={candidate.caption}
          watermark={variants.watermark ?? "A"}
        />
        <p className="mt-4 text-sm">
          <span className="font-bold">후보 {index + 1}</span> <span className="text-mute">{title.main}</span>
        </p>
        <div className="mt-3 flex justify-center gap-3">
          {result.candidates.map((c, i) => (
            <CandidateThumb key={i} videoId={videoId} index={i} title={titleFor(c, variants)} active={i === index} onClick={() => setIndex(i)} />
          ))}
        </div>
      </div>

      <div className="min-w-0 max-w-[620px]">
        <p className="flex items-center gap-1.5 font-bold text-success">
          <IconCheckCircle />
          {result.candidates.length}편 다 만들었어요
        </p>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          {title.top} {title.main}
        </h1>
        <p className="mt-3 truncate text-sm text-mute">{sourceTitle}</p>
        <p className="mt-1 text-mute">{formatDate(job.created_at)}</p>

        <div className="mt-7 rounded-[24px] border border-line bg-panel p-6 shadow-[0_2px_12px_rgb(0_0_0/0.04)]">
          <p className="text-xl font-bold">이 영상 어땠어요?</p>
          <p className="mt-2 text-mute">
            10초면 끝나요. 남겨 주신 점수는 실험 지표로 씁니다.
          </p>
          <div className="mt-5 grid grid-cols-5 gap-2.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setRating(n);
                  log("rating", n);
                }}
                className={`h-14 rounded-xl border text-lg font-bold transition-colors ${
                  rating === n ? "border-brand bg-brand text-white" : "border-line hover:border-dim"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-sm text-mute">
            <span>매우 아쉬워요</span>
            <span>매우 좋아요</span>
          </div>
          {rating !== null && <p className="mt-3 text-sm text-success">고마워요. 점수를 남겼어요.</p>}
        </div>

        <p className="mt-7 text-sm text-mute">
          유료 플랜으로 바꾼 뒤 다시 만들면 워터마크 없이 저장돼요.{" "}
          <Link href={pricing} className="underline">
            요금제 보기
          </Link>
        </p>
        <div className="mt-3">
          <button
            type="button"
            onClick={onDownload}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-hot text-lg font-bold text-white shadow-hot"
          >
            <IconDownload />
            PC에 저장
          </button>
        </div>

        <hr className="my-8 border-line" />
        <Link href="/" className="flex items-center gap-2 text-mute hover:text-fg">
          <IconPlus />새 숏폼 만들기
        </Link>

        <p className="mt-8 text-lg font-bold">Pro 플랜에서 더 할 수 있는 것</p>
        <p className="mt-1 text-sm text-mute">
          Pro 플랜(월 19,800원)에서 쓸 수 있어요.{" "}
          <Link href={pricing} className="underline">
            요금제 보기
          </Link>
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {PRO_FEATURES.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => {
                if (f.key === "watermark") log("watermark_free_click");
                router.push(pricing);
              }}
              className="flex items-start gap-3 rounded-2xl border border-line bg-panel p-4 text-left"
            >
              <span className="mt-0.5 text-xl text-mute">{f.icon}</span>
              <span>
                <span className="block font-bold">{f.name}</span>
                <span className="mt-1 block text-sm text-mute">{f.text}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {promoOpen && (
        <div className="fixed bottom-4 right-4 z-30 hidden w-[300px] rounded-[22px] bg-brand p-4 text-white shadow-2xl md:block">
          <div className="flex items-start justify-between">
            <span className="flex items-center gap-1 rounded-full bg-warning px-2.5 py-1 text-xs font-bold text-black">
              <IconGift />첫 구독 선물
            </span>
            <button type="button" onClick={() => setPromoOpen(false)} aria-label="닫기" className="rounded-md bg-white/20 px-2 text-lg leading-none">
              −
            </button>
          </div>
          <p className="mt-2 text-lg font-black italic">Pro 한 달 더 드려요</p>
          <div className="mt-2 grid grid-cols-2 overflow-hidden rounded-xl text-black">
            <div className="bg-white p-2.5">
              <p className="text-[11px]">이번 달</p>
              <p className="text-xl font-black italic">19,800원</p>
            </div>
            <div className="bg-warning p-2.5">
              <p className="text-[11px]">다음 달 · 선물</p>
              <p className="text-xl font-black italic">0원</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-white/80">셋째 달부터 19,800원/월 · 언제든 해지</p>
          <Link href={pricing} className="mt-3 flex h-11 items-center justify-center rounded-full bg-white font-bold text-brand">
            한 달 더 받기
          </Link>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-4 rounded-xl bg-panel px-5 py-3.5 font-bold shadow-[0_8px_30px_rgb(0_0_0/0.15)]">
          {toast}
          <button type="button" onClick={() => setToast(null)} aria-label="닫기" className="text-mute">
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
