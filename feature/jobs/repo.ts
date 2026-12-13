import "server-only";
import { createServerClient } from "@/lib/supabase/server";
import type { Transcript } from "@/lib/ai/xai";
import type { Job, JobResult, JobUsage } from "./types";

export async function createJob(input: {
  filePath: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  durationSec: number;
  estimatedSec: number;
}) {
  const { data, error } = await createServerClient()
    .from("jobs")
    .insert({
      file_path: input.filePath,
      file_name: input.fileName,
      file_size: input.fileSize,
      mime_type: input.mimeType,
      duration_sec: input.durationSec,
      estimated_sec: input.estimatedSec,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

export async function createYoutubeJob(url: string, estimatedSec: number) {
  const { data, error } = await createServerClient()
    .from("jobs")
    .insert({ source_type: "youtube", source_url: url, estimated_sec: estimatedSec })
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
