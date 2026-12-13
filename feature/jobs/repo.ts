import "server-only";
import { createServerClient } from "@/lib/supabase/server";
import type { Job, JobResult, JobUsage, Transcript, Variants } from "./types";

export async function createJob(input: {
  url: string;
  estimatedSec: number;
  variants: Variants;
  visitorId: string | null;
  ipHash: string | null;
}) {
  const { data, error } = await createServerClient()
    .from("jobs")
    .insert({
      source_url: input.url,
      estimated_sec: input.estimatedSec,
      variants: input.variants,
      visitor_id: input.visitorId,
      ip_hash: input.ipHash,
    })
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

// 최근 24시간 동안 만든 작업 수. ipHash를 주면 그 IP만 센다
export async function countJobsLastDay(ipHash?: string) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  let query = createServerClient().from("jobs").select("id", { count: "exact", head: true }).gte("created_at", since);
  if (ipHash) query = query.eq("ip_hash", ipHash);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

export async function getJobOwner(id: string) {
  const { data, error } = await createServerClient().from("jobs").select("visitor_id").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as { visitor_id: string | null } | null;
}

export async function setExample(id: string, on: boolean) {
  const { error } = await createServerClient().from("jobs").update({ is_example: on }).eq("id", id);
  if (error) throw error;
}

export async function listExamples(): Promise<Job[]> {
  const { data, error } = await createServerClient()
    .from("jobs")
    .select("*")
    .eq("is_example", true)
    .eq("status", "done")
    .order("created_at", { ascending: false })
    .limit(6);
  if (error) throw error;
  return (data ?? []) as Job[];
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

export async function listRecentJobs(limit = 10): Promise<Job[]> {
  const { data, error } = await createServerClient()
    .from("jobs")
    .select("*")
    .eq("status", "done")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as Job[];
}
