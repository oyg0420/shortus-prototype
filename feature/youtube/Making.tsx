"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PhoneFrame } from "@/ui/PhoneFrame";

// 분석 단계. 서버는 한 번의 요청으로 끝내므로, 단계는 예상 시간에 맞춘 안내다
const STEPS = [
  { label: "가져오기", until: 0.12 },
  { label: "말 받아쓰기", until: 0.5 },
  { label: "화면 보기", until: 0.8 },
  { label: "제목 만들기", until: 1 },
];

type Props = { jobId: string; videoId: string; createdAt: string; estimatedSec: number; claimable: boolean };

function formatSec(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return s >= 60 ? `${Math.floor(s / 60)}분 ${s % 60}초` : `${s}초`;
}

// 제작 화면. 2-2: 예상 소요 시간과 지금까지 걸린 시간을 함께 보여 준다
export function Making({ jobId, videoId, createdAt, estimatedSec, claimable }: Props) {
  const router = useRouter();
  const [now, setNow] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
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
  }, [jobId, claimable, router]);

  const elapsed = Math.max(0, (now - new Date(createdAt).getTime()) / 1000);
  const ratio = Math.min(elapsed / estimatedSec, 0.97);
  const percent = Math.floor(ratio * 100);
  const current = STEPS.findIndex((s) => ratio < s.until);
  const over = elapsed > estimatedSec;
  const R = 52;
  const C = 2 * Math.PI * R;

  return (
    <div className="grid items-center gap-10 md:grid-cols-[340px_1fr]">
      <PhoneFrame>
        <div
          className="absolute inset-0 scale-110 bg-cover bg-center opacity-60 blur-md"
          style={{ backgroundImage: `url(https://i.ytimg.com/vi/${videoId}/hqdefault.jpg)` }}
        />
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

      <div>
        <div className="rounded-card bg-panel-2 px-4 py-3 text-sm text-mute">
          {error
            ? error
            : over
              ? "예상보다 오래 걸리고 있습니다. 조금만 기다려 주세요."
              : `예상 소요 시간은 약 ${formatSec(estimatedSec)}입니다. 이 화면을 떠나지 말고 기다려 주세요.`}
        </div>
        <p className="mt-6 font-mono text-sm tabular-nums text-mute">
          {formatSec(elapsed)} / 약 {formatSec(estimatedSec)}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
          {error ? "분석하지 못했습니다." : "좋은 제목을 찾고 있습니다."}
        </h1>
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
