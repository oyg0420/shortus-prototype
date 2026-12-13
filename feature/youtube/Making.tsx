"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PhoneFrame } from "@/ui/PhoneFrame";

// 쇼더스 제작 화면의 단계. 서버는 한 번의 요청으로 끝내므로, 단계는 예상 시간에 맞춘 안내다
const STEPS = [
  { label: "가져오기", until: 0.12 },
  { label: "말 듣기", until: 0.45 },
  { label: "후보 고르기", until: 0.8 },
  { label: "만들기", until: 1 },
];

type Props = {
  jobId: string;
  videoId: string;
  sourceUrl: string;
  createdAt: string;
  estimatedSec: number;
  showEta: boolean;
  claimable: boolean;
  // 관리자 미리보기. 분석 요청 없이 진행 화면만 되풀이해 보여 준다
  demo?: boolean;
};

function formatSec(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return s >= 60 ? `${Math.floor(s / 60)}분 ${s % 60}초` : `${s}초`;
}

// 제작 화면. 가설 2-2: B 그룹만 예상 소요 시간과 지금까지 걸린 시간을 본다(A는 지금 쇼더스처럼 안내 없음)
export function Making({ jobId, videoId, sourceUrl, createdAt, estimatedSec, showEta, claimable, demo = false }: Props) {
  const router = useRouter();
  const [now, setNow] = useState(() => Date.now());
  const [mountedAt] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (demo) return;
    let poll: ReturnType<typeof setInterval> | undefined;
    // 이미 다른 요청이 분석 중이면(새로고침 등) 서버 화면을 다시 그려 끝났는지 본다
    const watch = () => {
      poll = setInterval(() => router.refresh(), 3000);
    };
    if (!claimable) {
      watch();
    } else {
      fetch(`/api/jobs/${jobId}/analyze`, { method: "POST" }).then(async (res) => {
        if (res.ok) return router.refresh();
        if (res.status === 409) return watch();
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "분석하지 못했습니다.");
      });
    }
    return () => clearInterval(poll);
  }, [jobId, claimable, router, demo]);

  const elapsed = demo
    ? ((now - mountedAt) / 1000) % (estimatedSec + 3)
    : Math.max(0, (now - new Date(createdAt).getTime()) / 1000);
  const ratio = Math.min(elapsed / estimatedSec, 0.97);
  const percent = Math.floor(ratio * 100);
  const current = STEPS.findIndex((s) => ratio < s.until);
  const over = elapsed > estimatedSec;
  const R = 52;
  const C = 2 * Math.PI * R;
  const thumb = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  return (
    <div className="grid items-center gap-12 md:grid-cols-[360px_1fr]">
      <PhoneFrame className="max-w-[360px]">
        <div className="absolute inset-0 scale-110 bg-cover bg-center opacity-60 blur-md" style={{ backgroundImage: `url(${thumb})` }} />
        <p className="absolute inset-x-6 top-10 line-clamp-2 break-all text-2xl font-bold text-white">{sourceUrl}</p>
        <div className="absolute inset-0 grid place-items-center">
          <div className="relative grid size-32 place-items-center">
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
              <circle cx="60" cy="60" r={R} fill="none" strokeWidth="6" className="stroke-white/25" />
              <circle
                cx="60"
                cy="60"
                r={R}
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - ratio)}
                className="stroke-brand transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <span className="text-3xl font-black tabular-nums text-white">{percent}%</span>
          </div>
        </div>
      </PhoneFrame>

      <div className="max-w-xl">
        {showEta && (
          <div className="rounded-card bg-panel-2 px-4 py-3 text-sm text-mute">
            {over
              ? "예상보다 오래 걸리고 있습니다. 조금만 기다려 주세요."
              : `예상 소요 시간은 약 ${formatSec(estimatedSec)}입니다. 지금 ${formatSec(elapsed)} 지났습니다.`}
          </div>
        )}
        <div className="mt-6 flex items-center gap-4">
          <span className="aspect-video w-32 shrink-0 rounded-xl bg-cover bg-center" style={{ backgroundImage: `url(${thumb})` }} />
          <div className="min-w-0">
            <p className="line-clamp-2 break-all font-bold">{sourceUrl}</p>
            <p className="mt-1 text-sm text-mute">유튜브 · 0:00 ~ 3:00</p>
          </div>
        </div>
        <h1 className="mt-6 text-2xl font-extrabold tracking-tight">{error ?? "좋은 장면을 찾고 있어요"}</h1>
        <ol className="mt-6 flex flex-col gap-4">
          {STEPS.map((s, i) => {
            const done = i < current;
            const active = i === current && !error;
            return (
              <li key={s.label} className="flex items-center gap-3">
                <span
                  className={`grid size-7 place-items-center rounded-full text-sm font-bold ${
                    done || active ? "bg-brand text-white" : "border border-line text-dim"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className={`font-bold ${done || active ? "text-fg" : "text-dim"}`}>{s.label}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
