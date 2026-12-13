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
  const valid = parseYoutube(url) !== null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!valid) return setError("유튜브 영상 주소를 확인해 주세요.");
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
      <div className="flex items-center gap-2 rounded-2xl border-2 border-fg bg-panel p-2 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.25)]">
        {valid && (
          <span className="hidden shrink-0 rounded-full bg-success/10 px-3 py-1.5 text-sm font-bold text-success sm:inline">
            유튜브 영상
          </span>
        )}
        <label htmlFor="youtube-url" className="sr-only">
          유튜브 영상 주소
        </label>
        <input
          id="youtube-url"
          type="url"
          inputMode="url"
          placeholder="유튜브 링크를 붙여 넣어 주세요"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={busy}
          className="h-12 min-w-0 flex-1 bg-transparent px-2 text-base text-fg placeholder:text-dim focus:outline-none sm:text-lg"
        />
        <button
          type="submit"
          disabled={busy || url.trim() === ""}
          className="h-12 shrink-0 rounded-xl bg-hot px-5 text-base font-bold text-white shadow-hot transition-opacity disabled:opacity-40 sm:px-7"
        >
          {busy ? "준비 중" : "만들기"}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}
    </form>
  );
}
