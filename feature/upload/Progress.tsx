"use client";

import { useEffect, useState } from "react";

export function formatSec(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return s >= 60 ? `${Math.floor(s / 60)}분 ${s % 60}초` : `${s}초`;
}

// 2-2. 예상 소요 시간과 지금까지 걸린 시간. startedAt이 없으면 예상 시간만 보여 준다
export function Progress({ label, estimatedSec, startedAt }: { label: string; estimatedSec: number; startedAt: number | null }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (startedAt === null) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [startedAt]);

  const busy = startedAt !== null;
  const elapsed = busy ? Math.max(0, (now - startedAt) / 1000) : 0;
  const progress = Math.min(elapsed / estimatedSec, 0.95);
  const over = elapsed > estimatedSec;

  return (
    <div className="rounded-xl bg-panel-2 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm text-mute">{label}</p>
        <p className="font-mono text-sm tabular-nums">
          {busy ? `${formatSec(elapsed)} / 약 ${formatSec(estimatedSec)}` : `약 ${formatSec(estimatedSec)}`}
        </p>
      </div>
      {busy && (
        <>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full bg-hot transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-dim">
            {over ? "예상보다 오래 걸리고 있습니다. 조금만 기다려 주세요." : "이 화면을 떠나지 말고 기다려 주세요."}
          </p>
        </>
      )}
    </div>
  );
}
