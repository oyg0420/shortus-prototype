import "server-only";
import { createServerClient } from "@/lib/supabase/server";
import { EXPERIMENTS, type ExperimentKey, type Variant, type Variants } from "@/feature/jobs/types";
import type { EventName, Mode } from "./config";

export async function getModes(): Promise<Record<ExperimentKey, Mode>> {
  const { data, error } = await createServerClient().from("experiments").select("key, mode");
  if (error) throw error;
  const modes = Object.fromEntries(EXPERIMENTS.map((k) => [k, "split"])) as Record<ExperimentKey, Mode>;
  for (const row of data ?? []) if (row.key in modes) modes[row.key as ExperimentKey] = row.mode as Mode;
  return modes;
}

export async function setMode(key: ExperimentKey, mode: Mode) {
  const { error } = await createServerClient()
    .from("experiments")
    .upsert({ key, mode, updated_at: new Date().toISOString() });
  if (error) throw error;
}

// 방문자 ID와 실험 이름으로 정하는 그룹. 같은 브라우저는 실험마다 늘 같은 그룹을 본다
function bucket(visitor: string, key: ExperimentKey): Variant {
  let h = 0;
  for (const ch of `${visitor}:${key}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 2 === 0 ? "A" : "B";
}

// 작업을 만들 때 실험마다 그룹을 정한다. 반반이면 방문자 ID로, 방문자 ID가 없으면 무작위로
export async function assignVariants(visitor: string | null): Promise<Variants> {
  const modes = await getModes();
  const pick = (key: ExperimentKey, m: Mode): Variant =>
    m !== "split" ? m : visitor ? bucket(visitor, key) : Math.random() < 0.5 ? "A" : "B";
  return Object.fromEntries(EXPERIMENTS.map((k) => [k, pick(k, modes[k])])) as Variants;
}

export async function recordEvent(input: { jobId: string | null; visitorId: string | null; name: EventName; value?: number }) {
  const { error } = await createServerClient()
    .from("events")
    .insert({ job_id: input.jobId, visitor_id: input.visitorId, name: input.name, value: input.value ?? null });
  if (error) throw error;
}

// 같은 방문자의 같은 작업, 같은 행동이 이미 있는지. 지표는 작업마다 한 번만 센다
export async function hasEvent(jobId: string, visitorId: string, name: EventName) {
  const { count, error } = await createServerClient()
    .from("events")
    .select("id", { count: "exact", head: true })
    .eq("job_id", jobId)
    .eq("visitor_id", visitorId)
    .eq("name", name);
  if (error) throw error;
  return (count ?? 0) > 0;
}
