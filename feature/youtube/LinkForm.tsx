"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { parseYoutube } from "@/feature/jobs/youtube";

// 랜딩의 링크 입력. 작업만 만들고 바로 제작 화면으로 넘어간다
export function LinkForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!parseYoutube(url)) return setError("유튜브 영상 주소를 확인해 주세요.");
    setBusy(true);
    try {
      const res = await fetch("/api/jobs/youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const job = await res.json();
      if (!res.ok) throw new Error(job.error ?? "만들기를 시작하지 못했습니다.");
      router.push(`/jobs/${job.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "문제가 생겼습니다. 다시 시도해 주세요.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="flex items-center gap-2 rounded-full bg-white p-2 pl-6 shadow-[0_10px_40px_-10px_rgb(255_45_85/0.35)]">
        <label htmlFor="youtube-url" className="sr-only">
          유튜브 영상 주소
        </label>
        <input
          id="youtube-url"
          type="url"
          inputMode="url"
          placeholder="youtube.com/watch?v=..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={busy}
          className="h-12 min-w-0 flex-1 bg-transparent text-lg text-black placeholder:text-black/35 focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || url.trim() === ""}
          className="h-12 shrink-0 rounded-full bg-hot-gradient px-6 text-base font-bold text-white transition-opacity disabled:opacity-50"
        >
          {busy ? "준비 중" : "쇼츠 만들기"}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-brand">{error}</p>}
    </form>
  );
}
