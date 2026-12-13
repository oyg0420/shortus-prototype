import type { JobResult, JobUsage } from "@/feature/jobs/types";

export type CandidateKey = "descriptive" | "hook" | "visualHook";

export const CANDIDATES: { key: CandidateKey; tag: string; name: string; input: string; hypothesis: string }[] = [
  { key: "descriptive", tag: "A", name: "기존 방식", input: "음성 대본", hypothesis: "기준" },
  { key: "hook", tag: "B", name: "후킹 문구", input: "음성 대본", hypothesis: "가설 1-2" },
  { key: "visualHook", tag: "B'", name: "화면 분석", input: "영상 화면과 소리", hypothesis: "가설 1-3" },
];

// 가설 1-2(A와 B), 1-3(B와 B'). 고른 후보가 미리보기 제목이 된다
export function TitleCandidates({
  result,
  selected,
  onSelect,
}: {
  result: JobResult;
  selected: CandidateKey;
  onSelect: (key: CandidateKey) => void;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      {!result.hasSpeech && (
        <p className="rounded-xl bg-warning/10 px-4 py-3 text-sm text-warning">
          음성이 감지되지 않았습니다. A와 B는 근거 없이 만든 제목입니다.
        </p>
      )}
      {CANDIDATES.map((c) => {
        const active = c.key === selected;
        return (
          <button
            key={c.key}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(c.key)}
            className={`rounded-card border-2 bg-panel p-4 text-left transition-colors ${
              active ? "border-brand" : "border-line hover:border-dim"
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className={`font-bold ${active ? "text-brand" : "text-mute"}`}>
                {c.tag}. {c.name}
              </span>
              <span className="text-dim">{c.hypothesis}</span>
            </div>
            <p className="mt-1.5 text-lg font-bold leading-snug">{result.titles[c.key]}</p>
            <p className="mt-1.5 text-xs text-dim">입력: {c.input}</p>
          </button>
        );
      })}
    </div>
  );
}

// B'의 근거와 호출별 비용. 1-3의 리스크(비용 증가)를 수치로 보여 준다
export function AnalysisDetails({ result, usage, transcript }: { result: JobResult; usage: JobUsage | null; transcript: string }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="rounded-card border border-line bg-panel p-4">
        <p className="text-xs font-bold text-mute">B&apos;가 화면에서 본 것</p>
        <p className="mt-1.5 text-sm">{result.titles.visualNotes}</p>
      </div>
      {usage && (
        <div className="grid grid-cols-2 gap-2.5 text-sm">
          <Stat label="대본만 (A, B)" tokens={usage.textOnly.totalTokens} ms={usage.textMs} />
          <Stat label="영상 포함 (B')" tokens={usage.withVideo.totalTokens} ms={usage.videoMs} />
        </div>
      )}
      {transcript && (
        <details className="rounded-card border border-line bg-panel p-4 text-sm">
          <summary className="cursor-pointer font-bold text-mute">음성 대본 보기</summary>
          <p className="mt-2 whitespace-pre-wrap leading-relaxed">{transcript}</p>
        </details>
      )}
    </div>
  );
}

function Stat({ label, tokens, ms }: { label: string; tokens: number; ms: number }) {
  return (
    <div className="rounded-card border border-line bg-panel p-4">
      <p className="text-xs text-mute">{label}</p>
      <p className="mt-1 font-mono tabular-nums">{tokens.toLocaleString()} 토큰</p>
      <p className="font-mono text-xs tabular-nums text-dim">{(ms / 1000).toFixed(1)}초</p>
    </div>
  );
}
