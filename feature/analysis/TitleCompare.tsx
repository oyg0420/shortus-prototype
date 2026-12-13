import type { JobResult, JobUsage } from "@/feature/jobs/types";

type Row = { tag: string; title: string; input: string; hypothesis: string; highlight?: boolean };

function Card({ row }: { row: Row }) {
  return (
    <div className={`rounded-card border p-4 ${row.highlight ? "border-brand/40 bg-brand-soft" : "border-line bg-panel"}`}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className={`font-bold ${row.highlight ? "text-brand" : "text-mute"}`}>{row.tag}</span>
        <span className="text-dim">{row.hypothesis}</span>
      </div>
      <p className="mt-2 text-lg font-bold leading-snug">{row.title}</p>
      <p className="mt-2 text-xs text-dim">입력: {row.input}</p>
    </div>
  );
}

// 가설 1-2(A와 B), 1-3(B와 B')
export function TitleCompare({ result, usage }: { result: JobResult; usage: JobUsage | null }) {
  const { titles } = result;
  const rows: Row[] = [
    { tag: "A. 기존 방식", title: titles.descriptive, input: "음성 대본", hypothesis: "기준" },
    { tag: "B. 후킹 문구", title: titles.hook, input: "음성 대본", hypothesis: "가설 1-2" },
    { tag: "B'. 화면 분석", title: titles.visualHook, input: "영상 화면과 음성 대본", hypothesis: "가설 1-3", highlight: true },
  ];

  return (
    <div className="flex flex-col gap-3">
      {!result.hasSpeech && (
        <p className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
          음성이 감지되지 않았습니다. A와 B는 근거 없이 만든 제목입니다.
        </p>
      )}
      {rows.map((row) => (
        <Card key={row.tag} row={row} />
      ))}
      <div className="rounded-card border border-line bg-panel p-4">
        <p className="text-xs font-bold text-mute">B&apos;가 화면에서 본 것</p>
        <p className="mt-1.5 text-sm">{titles.visualNotes}</p>
      </div>
      {usage && (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Stat label="대본만 (A, B)" tokens={usage.textOnly.totalTokens} ms={usage.textMs} />
          <Stat label="영상 포함 (B')" tokens={usage.withVideo.totalTokens} ms={usage.videoMs} />
        </div>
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
