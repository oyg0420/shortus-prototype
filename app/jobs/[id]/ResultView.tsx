"use client";

import { useState } from "react";
import type { Job, JobResult } from "@/feature/jobs/types";
import { ShortsPreview, WatermarkToggle, type WatermarkVariant } from "@/feature/watermark/ShortsPreview";
import { AnalysisDetails, TitleCandidates, type CandidateKey } from "@/feature/analysis/TitleCandidates";

const PRO_FEATURES = [
  { name: "워터마크 없이 저장", pro: true, highlight: true },
  { name: "다른 언어로 만들기", pro: false },
  { name: "화자 추적", pro: true },
  { name: "4K로 저장", pro: true },
];

// 결과 화면. 쇼더스 결과 화면을 재현하고, 미리보기와 후보, 워터마크 토글을 한 상태로 묶는다
export function ResultView({
  job,
  result,
  videoId,
  shorts,
  actualSec,
}: {
  job: Job;
  result: JobResult;
  videoId: string;
  shorts: boolean;
  actualSec: number | null;
}) {
  const [selected, setSelected] = useState<CandidateKey>("visualHook");
  const [variant, setVariant] = useState<WatermarkVariant>("A");
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="grid gap-10 md:grid-cols-[340px_1fr]">
      <div className="flex flex-col gap-5">
        <ShortsPreview videoId={videoId} shorts={shorts} title={result.titles[selected]} variant={variant} />
        <WatermarkToggle value={variant} onChange={setVariant} />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-bold text-success">✓ 제목 후보 3개를 만들었습니다</p>
        <h1 className="mt-2 text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">{result.titles[selected]}</h1>
        <p className="mt-1 truncate text-sm text-mute">{job.source_url}</p>
        {actualSec !== null && (
          <p className="mt-1 font-mono text-sm tabular-nums text-dim">
            예상 {job.estimated_sec}초, 실제 {actualSec}초 (가설 2-2)
          </p>
        )}

        <button
          type="button"
          onClick={() => setNotice("프로토타입이라 저장은 되지 않습니다.")}
          className="mt-6 h-14 w-full rounded-2xl bg-hot text-base font-bold text-white shadow-hot"
        >
          무료 가입하고 저장하기
        </button>
        {notice && <p className="mt-2 text-center text-sm text-mute">{notice}</p>}

        <h2 className="mb-3 mt-8 text-lg font-bold">제목 후보 (가설 1-2, 1-3)</h2>
        <TitleCandidates result={result} selected={selected} onSelect={setSelected} />
        <div className="mt-2.5">
          <AnalysisDetails result={result} usage={job.usage} transcript={job.transcript?.text ?? ""} />
        </div>

        <h2 className="mb-3 mt-8 text-lg font-bold">가입하면 쓸 수 있는 기능</h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {PRO_FEATURES.map((f) => (
            <button
              key={f.name}
              type="button"
              onClick={() =>
                setNotice(
                  f.highlight
                    ? "가설 1-1에서는 이 버튼의 클릭률을 워터마크 A, B 그룹별로 비교합니다."
                    : "프로토타입이라 동작하지 않습니다.",
                )
              }
              className={`flex items-center justify-between rounded-card border bg-panel px-4 py-3.5 text-left font-bold ${
                f.highlight ? "border-brand" : "border-line"
              }`}
            >
              {f.name}
              {f.pro && <span className="rounded-md bg-panel-2 px-2 py-0.5 text-xs font-semibold text-mute">Pro</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
