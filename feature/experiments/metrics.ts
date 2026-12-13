import "server-only";
import { createServerClient } from "@/lib/supabase/server";
import { EXPERIMENTS, type ExperimentKey, type Variant, type Variants } from "@/feature/jobs/types";
import { EXPERIMENT_INFO } from "./config";

export type VariantStats = {
  jobs: number; // 이 그룹에 배정된 작업
  views: number; // 결과 화면을 본 작업
  metric: number; // 핵심 행동을 한 작업
  checkouts: number; // 결제를 끝낸 작업
  ratingAvg: number | null;
};

export type ExperimentStats = Record<Variant, VariantStats>;

const empty = (): VariantStats => ({ jobs: 0, views: 0, metric: 0, checkouts: 0, ratingAvg: null });

// 작업의 그룹과 행동 기록을 합쳐 실험별, 그룹별로 센다. 같은 작업의 같은 행동은 한 번으로 센다
export async function experimentStats(): Promise<Record<ExperimentKey, ExperimentStats>> {
  const db = createServerClient();
  const [{ data: jobs, error: jobsError }, { data: events, error: eventsError }] = await Promise.all([
    db.from("jobs").select("id, variants").eq("status", "done"),
    db.from("events").select("job_id, name, value").not("job_id", "is", null),
  ]);
  if (jobsError) throw jobsError;
  if (eventsError) throw eventsError;

  const byJob = new Map<string, { names: Set<string>; ratings: number[] }>();
  for (const e of events ?? []) {
    const entry = byJob.get(e.job_id) ?? { names: new Set(), ratings: [] };
    entry.names.add(e.name);
    if (e.name === "rating" && e.value !== null) entry.ratings.push(Number(e.value));
    byJob.set(e.job_id, entry);
  }

  const stats = Object.fromEntries(EXPERIMENTS.map((k) => [k, { A: empty(), B: empty() }])) as Record<ExperimentKey, ExperimentStats>;
  const ratingSums = Object.fromEntries(EXPERIMENTS.map((k) => [k, { A: [0, 0], B: [0, 0] }])) as Record<
    ExperimentKey,
    Record<Variant, [number, number]>
  >;

  for (const job of jobs ?? []) {
    const variants = (job.variants ?? {}) as Partial<Variants>;
    const done = byJob.get(job.id);
    for (const key of EXPERIMENTS) {
      const v = variants[key];
      if (!v) continue;
      const s = stats[key][v];
      s.jobs += 1;
      if (done?.names.has("result_view")) s.views += 1;
      if (done?.names.has(EXPERIMENT_INFO[key].metricEvent)) s.metric += 1;
      if (done?.names.has("checkout_complete")) s.checkouts += 1;
      for (const r of done?.ratings ?? []) {
        ratingSums[key][v][0] += r;
        ratingSums[key][v][1] += 1;
      }
    }
  }
  for (const key of EXPERIMENTS)
    for (const v of ["A", "B"] as const) {
      const [sum, n] = ratingSums[key][v];
      stats[key][v].ratingAvg = n ? sum / n : null;
    }
  return stats;
}
