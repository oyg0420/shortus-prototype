import "server-only";
import { createServerClient } from "@/lib/supabase/server";
import type { Job, JobResult, JobUsage, Transcript } from "./types";

export async function createJob(url: string, estimatedSec: number) {
  const { data, error } = await createServerClient()
    .from("jobs")
    .insert({ source_url: url, estimated_sec: estimatedSec })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

export async function getJob(id: string): Promise<Job | null> {
  const { data, error } = await createServerClient().from("jobs").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Job | null;
}

export async function countJobsToday() {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  const { count, error } = await createServerClient()
    .from("jobs")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since.toISOString());
  if (error) throw error;
  return count ?? 0;
}

// uploading인 작업만 analyzing으로 바꾼다. 같은 작업을 두 번 분석하지 않게 한 요청만 이긴다
export async function claimForAnalysis(id: string): Promise<Job | null> {
  const { data, error } = await createServerClient()
    .from("jobs")
    .update({ status: "analyzing", started_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "uploading")
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data as Job | null;
}

export async function completeJob(id: string, transcript: Transcript, result: JobResult, usage: JobUsage) {
  const { error } = await createServerClient()
    .from("jobs")
    .update({ status: "done", finished_at: new Date().toISOString(), transcript, result, usage })
    .eq("id", id);
  if (error) throw error;
}

export async function failJob(id: string, message: string) {
  await createServerClient()
    .from("jobs")
    .update({ status: "failed", finished_at: new Date().toISOString(), error: message.slice(0, 500) })
    .eq("id", id);
}

// 다 만든 작업만, 아직 다른 사람이 저장하지 않았을 때 저장한다
export async function saveJob(id: string, userId: string) {
  const { data, error } = await createServerClient()
    .from("jobs")
    .update({ user_id: userId, saved_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "done")
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return data !== null;
}
