"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { YOUTUBE_ESTIMATED_SEC } from "@/feature/jobs/limits";
import { parseYoutube } from "@/feature/jobs/youtube";
import { Button } from "@/ui/Button";
import { Progress } from "./Progress";
import { runAnalysis } from "./runAnalysis";

export function YoutubeForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const busy = startedAt !== null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!parseYoutube(url)) return setError("유튜브 영상 주소를 확인해 주세요.");
    setStartedAt(Date.now());
    try {
      const res = await fetch("/api/jobs/youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const job = await res.json();
      if (!res.ok) throw new Error(job.error ?? "분석을 시작하지 못했습니다.");
      await runAnalysis(job.id);
      router.push(`/jobs/${job.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "문제가 생겼습니다. 다시 시도해 주세요.");
      setStartedAt(null);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="youtube-url" className="text-sm font-bold">
          유튜브 영상 주소
        </label>
        <input
          id="youtube-url"
          type="url"
          inputMode="url"
          placeholder="https://www.youtube.com/shorts/..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={busy}
          className="mt-2 h-12 w-full rounded-xl border border-line bg-panel-2 px-4 text-fg placeholder:text-dim focus:border-brand focus:outline-none"
        />
        <p className="mt-2 text-xs text-dim">공개된 영상만 분석할 수 있습니다. 긴 영상은 앞 3분만 봅니다.</p>
      </div>
      <Progress
        label={busy ? "음성을 듣고 화면을 보는 중입니다." : "예상 소요 시간"}
        estimatedSec={YOUTUBE_ESTIMATED_SEC}
        startedAt={startedAt}
      />
      <Button type="submit" disabled={busy || url.trim() === ""}>
        {busy ? "분석 중" : "제목 만들기"}
      </Button>
      {error && <p className="text-sm text-danger">{error}</p>}
    </form>
  );
}
