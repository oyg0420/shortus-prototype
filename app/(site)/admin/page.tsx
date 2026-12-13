import Link from "next/link";
import { Body } from "@/ui/layout/Body";
import { EXPERIMENTS, titleFor, type ExperimentKey, type JobResult } from "@/feature/jobs/types";
import { listRecentJobs } from "@/feature/jobs/repo";
import { EXPERIMENT_INFO, type Mode } from "@/feature/experiments/config";
import { getModes } from "@/feature/experiments/repo";
import { experimentStats, type VariantStats } from "@/feature/experiments/metrics";
import { PRICE, costKrw, tokensByApproach, type Tokens } from "@/feature/experiments/cost";
import { isAdmin } from "@/feature/experiments/admin";
import { changeMode, toggleExample } from "./actions";

export const dynamic = "force-dynamic";

const MODE_LABEL: Record<Mode, string> = { A: "A만", split: "반반", B: "B만" };

const pct = (n: number, d: number) => (d === 0 ? "-" : `${((n / d) * 100).toFixed(1)}%`);
const krw = (n: number) => `${n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString()}원`;

function CostAnalysis({ jobs }: { jobs: { usage: Parameters<typeof tokensByApproach>[0] }[] }) {
  if (jobs.length === 0) return <p className="text-mute">토큰 기록이 있는 작업이 아직 없습니다.</p>;
  const sum = (pick: (t: ReturnType<typeof tokensByApproach>) => Tokens): Tokens => {
    const all = jobs.map((j) => pick(tokensByApproach(j.usage)));
    return {
      input: all.reduce((a, t) => a + t.input, 0) / all.length,
      output: all.reduce((a, t) => a + t.output, 0) / all.length,
    };
  };
  const rows = [
    { name: "대본 기반 (운영 가정)", desc: "소리만 받아쓰고 대본으로 제목. A, B 그룹", t: sum((x) => x.transcriptAudio) },
    { name: "대본 기반 (프로토타입 실측)", desc: "받아쓰기도 영상으로 해서 화면 토큰이 들어감", t: sum((x) => x.transcriptMeasured) },
    { name: "영상 기반", desc: "화면을 보고 하이라이트와 제목. B' 그룹", t: sum((x) => x.video) },
  ];
  const base = costKrw(rows[0].t);
  const video = costKrw(rows[2].t);
  const ratio = base > 0 ? video / base : 0;
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-xs text-mute">
            <tr>
              <th className="pb-2 font-normal">방식</th>
              <th className="px-3 pb-2 text-right font-normal">입력 토큰</th>
              <th className="px-3 pb-2 text-right font-normal">출력 토큰</th>
              <th className="px-3 pb-2 text-right font-normal">1건 비용</th>
              <th className="pl-3 pb-2 text-right font-normal">1만 건 비용</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-line">
                <td className="py-3 pr-3">
                  <span className="font-bold">{r.name}</span>
                  <span className="block text-xs text-mute">{r.desc}</span>
                </td>
                <td className="px-3 text-right tabular-nums">{Math.round(r.t.input).toLocaleString()}</td>
                <td className="px-3 text-right tabular-nums">{Math.round(r.t.output).toLocaleString()}</td>
                <td className="px-3 text-right tabular-nums">{krw(costKrw(r.t))}</td>
                <td className="pl-3 text-right tabular-nums">{krw(costKrw(r.t) * 10_000)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 rounded-xl bg-panel-2 p-4 text-sm leading-relaxed">
        <p className="font-bold">
          영상 기반은 대본 기반(운영 가정)보다 1건당 약 {ratio.toFixed(1)}배, {krw(video - base)} 더 듭니다.
        </p>
        <p className="mt-1 text-mute">
          화면 토큰이 입력의 대부분을 차지합니다. 모든 영상에 화면 분석을 붙이기보다, 말이 없거나 대본만으로 맥락을 알기 어려운 영상에만 붙이거나
          Pro 기능으로 두는 방식을 검토합니다(보고서 가설 3의 리스크와 같습니다).
        </p>
      </div>
      <p className="mt-3 text-xs text-dim">
        가정: Gemini 3.5 Flash 입력 ${PRICE.inputPerM}, 출력 ${PRICE.outputPerM} / 1M 토큰(공식 가격표로 확인 필요), 오디오 초당{" "}
        {PRICE.audioTokensPerSec}토큰, 1달러 {PRICE.krwPerUsd.toLocaleString()}원, 앞 3분 분석. 최근 {jobs.length}건 평균.
      </p>
    </>
  );
}

function ModeToggle({ experiment, current, editable }: { experiment: ExperimentKey; current: Mode; editable: boolean }) {
  return (
    <form action={changeMode} className="grid grid-cols-3 rounded-full border border-line bg-panel p-1" title={editable ? undefined : "관리자 링크로 들어오면 바꿀 수 있습니다"}>
      <input type="hidden" name="key" value={experiment} />
      {(["A", "split", "B"] as const).map((m) => (
        <button
          key={m}
          name="mode"
          value={m}
          disabled={!editable}
          className={`h-8 rounded-full px-3 text-sm font-bold disabled:cursor-not-allowed ${current === m ? "bg-fg text-white" : "text-mute enabled:hover:text-fg"}`}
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

// 미리보기 주소. 지표에 넣지 않는다. eta는 제작 화면을 다시 보여 준다
function previewHref(jobId: string, key: ExperimentKey, v: "A" | "B") {
  return key === "eta" ? `/jobs/${jobId}?making=1&eta=${v}` : `/jobs/${jobId}?${key}=${v}`;
}

// A/B 실험 관리. 실험마다 그룹 배정을 바꾸고, 그룹별 클릭률과 결제율을 본다.
// 보기는 누구나, 바꾸기는 /admin?key= 링크로 들어온 브라우저만 된다
export default async function AdminPage() {
  const [modes, stats, jobs, editable] = await Promise.all([getModes(), experimentStats(), listRecentJobs(20), isAdmin()]);
  const latest = jobs.find((j) => (j.result as JobResult | null)?.version === 2);

  return (
    <Body>
      <h1 className="text-3xl font-extrabold tracking-tight">A/B 실험</h1>
      <p className="mt-2 text-mute">
        반반이면 방문자(기기와 브라우저 쿠키)마다 그룹이 정해지고, 새로 만드는 작업부터 적용됩니다. 비율은 결과 화면을 본 작업 기준입니다.
      </p>
      {!editable && (
        <p className="mt-4 rounded-xl bg-panel-2 px-4 py-3 text-sm text-mute">보기 전용입니다. 그룹 배정을 바꾸려면 받은 관리자 링크로 들어와 주세요.</p>
      )}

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
                <div className="flex flex-col items-end gap-2">
                  <ModeToggle experiment={key} current={modes[key]} editable={editable} />
                  {latest && (
                    <p className="flex gap-3 text-xs">
                      <Link href={previewHref(latest.id, key, "A")} className="text-mute underline hover:text-fg">
                        A 화면 보기
                      </Link>
                      <Link href={previewHref(latest.id, key, "B")} className="text-mute underline hover:text-fg">
                        B 화면 보기
                      </Link>
                    </p>
                  )}
                </div>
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

      <h2 className="mt-12 text-2xl font-extrabold tracking-tight">비용 분석: 대본 기반과 영상 기반</h2>
      <p className="mt-2 text-mute">가설 1-3의 리스크(AI 처리 비용 증가)를 실제 토큰 기록으로 확인합니다.</p>
      <section className="mt-5 rounded-card border border-line bg-panel p-5">
        <CostAnalysis jobs={jobs.filter((j) => j.usage && (j.result as JobResult | null)?.version === 2).map((j) => ({ usage: j.usage! }))} />
      </section>

      <h2 className="mt-12 text-2xl font-extrabold tracking-tight">최근 작업의 제목 비교</h2>
      <p className="mt-2 text-mute">후보 1의 제목 4가지입니다. 그룹 이름을 누르면 그 그룹의 결과 화면을 미리 봅니다(지표에 넣지 않음).</p>
      <div className="mt-5 flex flex-col gap-4">
        {jobs.length === 0 && <p className="text-mute">아직 다 만든 작업이 없습니다.</p>}
        {jobs.slice(0, 8).map((job) => {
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
                <span className="flex items-center gap-3">
                  <span className="font-mono text-xs text-dim">
                    배정 {EXPERIMENTS.map((k) => `${k}:${job.variants[k] ?? "-"}`).join(" ")}
                  </span>
                  {editable ? (
                    <form action={toggleExample}>
                      <input type="hidden" name="id" value={job.id} />
                      <input type="hidden" name="on" value={job.is_example ? "0" : "1"} />
                      <button className={`rounded-full px-3 py-1 text-xs font-bold ${job.is_example ? "bg-brand text-white" : "border border-line text-mute"}`}>
                        {job.is_example ? "예시로 지정됨" : "예시로 지정"}
                      </button>
                    </form>
                  ) : (
                    job.is_example && <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand">예시</span>
                  )}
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
