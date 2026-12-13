import Link from "next/link";
import { Body } from "@/ui/layout/Body";
import { EXPERIMENTS, titleFor, type ExperimentKey, type JobResult } from "@/feature/jobs/types";
import { listRecentJobs } from "@/feature/jobs/repo";
import { EXPERIMENT_INFO, type Mode } from "@/feature/experiments/config";
import { getModes } from "@/feature/experiments/repo";
import { experimentStats, type VariantStats } from "@/feature/experiments/metrics";
import { changeMode } from "./actions";

export const dynamic = "force-dynamic";

const MODE_LABEL: Record<Mode, string> = { A: "A만", split: "반반", B: "B만" };

const pct = (n: number, d: number) => (d === 0 ? "-" : `${((n / d) * 100).toFixed(1)}%`);

function ModeToggle({ experiment, current }: { experiment: ExperimentKey; current: Mode }) {
  return (
    <form action={changeMode} className="grid grid-cols-3 rounded-full border border-line bg-panel p-1">
      <input type="hidden" name="key" value={experiment} />
      {(["A", "split", "B"] as const).map((m) => (
        <button
          key={m}
          name="mode"
          value={m}
          className={`h-8 rounded-full px-3 text-sm font-bold ${current === m ? "bg-fg text-white" : "text-mute hover:text-fg"}`}
        >
          {MODE_LABEL[m]}
        </button>
      ))}
    </form>
  );
}

function StatRow({ label, desc, s, metric }: { label: string; desc: string; s: VariantStats; metric: string }) {
  return (
    <tr className="border-t border-line">
      <td className="py-3 pr-3">
        <span className="font-bold">{label}</span>
        <span className="block text-xs text-mute">{desc}</span>
      </td>
      <td className="px-3 text-right tabular-nums">{s.jobs}</td>
      <td className="px-3 text-right tabular-nums">{s.views}</td>
      <td className="px-3 text-right tabular-nums" title={metric}>
        {s.metric} <span className="text-mute">({pct(s.metric, s.views)})</span>
      </td>
      <td className="px-3 text-right tabular-nums">
        {s.checkouts} <span className="text-mute">({pct(s.checkouts, s.views)})</span>
      </td>
      <td className="pl-3 text-right tabular-nums">{s.ratingAvg === null ? "-" : s.ratingAvg.toFixed(1)}</td>
    </tr>
  );
}

// A/B 실험 관리. 실험마다 그룹 배정을 바꾸고, 그룹별 클릭률과 결제율을 본다.
// 로그인이 없는 프로토타입이라 이 화면은 누구나 열 수 있다
export default async function AdminPage() {
  const [modes, stats, jobs] = await Promise.all([getModes(), experimentStats(), listRecentJobs(8)]);

  return (
    <Body>
      <h1 className="text-3xl font-extrabold tracking-tight">A/B 실험</h1>
      <p className="mt-2 text-mute">
        반반이면 방문자(기기와 브라우저 쿠키)마다 그룹이 정해지고, 새로 만드는 작업부터 적용됩니다. 비율은 결과 화면을 본 작업 기준입니다.
      </p>

      <div className="mt-8 flex flex-col gap-5">
        {EXPERIMENTS.map((key) => {
          const info = EXPERIMENT_INFO[key];
          return (
            <section key={key} className="rounded-card border border-line bg-panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-brand">가설 {info.hypothesis}</p>
                  <h2 className="text-xl font-bold">{info.title}</h2>
                  <p className="mt-1 text-sm text-mute">핵심 지표: {info.metric}</p>
                </div>
                <ModeToggle experiment={key} current={modes[key]} />
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] text-sm">
                  <thead className="text-left text-xs text-mute">
                    <tr>
                      <th className="pb-2 font-normal">그룹</th>
                      <th className="px-3 pb-2 text-right font-normal">작업</th>
                      <th className="px-3 pb-2 text-right font-normal">결과 확인</th>
                      <th className="px-3 pb-2 text-right font-normal">핵심 클릭(율)</th>
                      <th className="px-3 pb-2 text-right font-normal">결제(율)</th>
                      <th className="pl-3 pb-2 text-right font-normal">평점</th>
                    </tr>
                  </thead>
                  <tbody>
                    <StatRow label="A" desc={info.a} s={stats[key].A} metric={info.metric} />
                    <StatRow label="B" desc={info.b} s={stats[key].B} metric={info.metric} />
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>

      <h2 className="mt-12 text-2xl font-extrabold tracking-tight">최근 작업의 제목 비교</h2>
      <p className="mt-2 text-mute">후보 1의 제목 4가지입니다. 그룹 이름을 누르면 그 그룹의 결과 화면을 미리 봅니다(지표에 넣지 않음).</p>
      <div className="mt-5 flex flex-col gap-4">
        {jobs.length === 0 && <p className="text-mute">아직 다 만든 작업이 없습니다.</p>}
        {jobs.map((job) => {
          const result = job.result as JobResult | null;
          if (!result || result.version !== 2) return null;
          const c = result.candidates[0];
          const cell = (v: { hook: "A" | "B"; visual: "A" | "B" }, label: string) => {
            const t = titleFor(c, v);
            return (
              <Link
                href={`/jobs/${job.id}?hook=${v.hook}&visual=${v.visual}`}
                className="rounded-xl border border-line p-3 hover:border-dim"
              >
                <span className="text-xs font-bold text-mute">{label}</span>
                <span className="mt-1 block text-xs">{t.top}</span>
                <span className="block font-bold">{t.main}</span>
              </Link>
            );
          };
          return (
            <div key={job.id} className="rounded-card border border-line bg-panel p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="truncate text-mute">{job.source_url}</span>
                <span className="font-mono text-xs text-dim">
                  배정 {EXPERIMENTS.map((k) => `${k}:${job.variants[k] ?? "-"}`).join(" ")}
                </span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {cell({ hook: "A", visual: "A" }, "대본, 설명형 (기존)")}
                {cell({ hook: "B", visual: "A" }, "대본, MZ 후킹 (1-2)")}
                {cell({ hook: "A", visual: "B" }, "화면, 설명형 (1-3)")}
                {cell({ hook: "B", visual: "B" }, "화면, MZ 후킹 (1-2+1-3)")}
              </div>
              {job.usage && (
                <p className="mt-3 text-xs text-mute">
                  토큰: 받아쓰기 {job.usage.transcribe.totalTokens.toLocaleString()}, 화면 {job.usage.withVideo.totalTokens.toLocaleString()}, 대본만{" "}
                  {job.usage.textOnly.totalTokens.toLocaleString()}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </Body>
  );
}
