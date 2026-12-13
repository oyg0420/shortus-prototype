"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@/lib/supabase/browser";
import { ACCEPTED_TYPES, MAX_DURATION_SEC, MAX_FILE_BYTES, estimateSeconds } from "@/feature/jobs/limits";
import { Button } from "@/ui/Button";
import { Progress, formatSec } from "./Progress";
import { runAnalysis } from "./runAnalysis";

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

const LABELS: Record<Phase, string> = {
  idle: "예상 소요 시간",
  uploading: "영상을 올리고 있습니다.",
  analyzing: "음성을 듣고 화면을 보는 중입니다.",
};

export function UploadForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);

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
      await runAnalysis(job.id);
      router.push(`/jobs/${job.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "문제가 생겼습니다. 다시 시도해 주세요.");
      setPhase("idle");
      setStartedAt(null);
    }
  }

  const busy = phase !== "idle";

  return (
    <div>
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
          <Progress label={LABELS[phase]} estimatedSec={picked.estimatedSec} startedAt={startedAt} />
          <Button onClick={onStart} disabled={busy}>
            {busy ? "분석 중" : "제목 만들기"}
          </Button>
        </div>
      )}

      {error && <p className="mt-4 text-sm text-danger">{error}</p>}
    </div>
  );
}
