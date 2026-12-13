"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@/lib/supabase/browser";
import { ACCEPTED_TYPES, MAX_DURATION_SEC, MAX_FILE_BYTES, estimateSeconds } from "@/feature/jobs/limits";
import { Button } from "@/ui/Button";

type Picked = { file: File; durationSec: number; estimatedSec: number };
type Phase = "idle" | "uploading" | "analyzing";

function readDuration(file: File) {
  return new Promise<number>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("영상 길이를 읽지 못했습니다."));
    };
    video.src = url;
  });
}

function formatSec(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return s >= 60 ? `${Math.floor(s / 60)}분 ${s % 60}초` : `${s}초`;
}

export function UploadForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (startedAt === null) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [startedAt]);

  async function onPick(file: File | undefined) {
    setError(null);
    setPicked(null);
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) return setError("mp4, mov, webm 영상만 올릴 수 있습니다.");
    if (file.size > MAX_FILE_BYTES) return setError("50MB 이하 영상만 올릴 수 있습니다.");
    try {
      const durationSec = await readDuration(file);
      if (durationSec > MAX_DURATION_SEC) return setError("3분 이하 영상만 올릴 수 있습니다.");
      setPicked({ file, durationSec, estimatedSec: estimateSeconds(file.size, durationSec) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "영상을 읽지 못했습니다.");
    }
  }

  async function onStart() {
    if (!picked) return;
    setError(null);
    setPhase("uploading");
    setStartedAt(Date.now());
    setNow(Date.now());
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: picked.file.name,
          fileSize: picked.file.size,
          mimeType: picked.file.type,
          durationSec: picked.durationSec,
        }),
      });
      const job = await res.json();
      if (!res.ok) throw new Error(job.error ?? "업로드를 준비하지 못했습니다.");

      const { error: uploadError } = await createBrowserClient()
        .storage.from("videos")
        .uploadToSignedUrl(job.path, job.token, picked.file, { contentType: picked.file.type });
      if (uploadError) throw new Error("영상을 올리지 못했습니다.");

      setPhase("analyzing");
      const analyzed = await fetch(`/api/jobs/${job.id}/analyze`, { method: "POST" });
      if (!analyzed.ok) throw new Error((await analyzed.json()).error ?? "분석하지 못했습니다.");

      router.push(`/jobs/${job.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "문제가 생겼습니다. 다시 시도해 주세요.");
      setPhase("idle");
      setStartedAt(null);
    }
  }

  const busy = phase !== "idle";
  const elapsed = startedAt ? (now - startedAt) / 1000 : 0;
  const progress = picked ? Math.min(elapsed / picked.estimatedSec, 0.95) : 0;
  const over = picked ? elapsed > picked.estimatedSec : false;

  return (
    <div className="rounded-card border border-line bg-panel p-5 sm:p-6">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={(e) => onPick(e.target.files?.[0])}
      />

      {!picked ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center gap-2 rounded-card border border-dashed border-line px-4 py-12 text-center transition-colors hover:border-brand hover:bg-brand-soft"
        >
          <span className="text-base font-bold">영상 파일 고르기</span>
          <span className="text-sm text-mute">mp4, mov, webm. 50MB, 3분 이하.</span>
        </button>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-bold">{picked.file.name}</p>
              <p className="text-sm text-mute">
                {formatSec(picked.durationSec)}, {(picked.file.size / 1024 / 1024).toFixed(1)}MB
              </p>
            </div>
            {!busy && (
              <Button variant="ghost" size="sm" onClick={() => inputRef.current?.click()}>
                다른 영상
              </Button>
            )}
          </div>

          <div className="rounded-xl bg-panel-2 p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm text-mute">
                {phase === "idle" && "예상 소요 시간"}
                {phase === "uploading" && "영상을 올리고 있습니다."}
                {phase === "analyzing" && "음성을 듣고 화면을 보는 중입니다."}
              </p>
              <p className="font-mono text-sm tabular-nums">
                {busy ? `${formatSec(elapsed)} / 약 ${formatSec(picked.estimatedSec)}` : `약 ${formatSec(picked.estimatedSec)}`}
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

          <Button onClick={onStart} disabled={busy}>
            {busy ? "분석 중" : "제목 만들기"}
          </Button>
        </div>
      )}

      {error && <p className="mt-4 text-sm text-danger">{error}</p>}
    </div>
  );
}
