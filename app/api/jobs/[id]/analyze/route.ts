import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, VIDEO_BUCKET } from "@/lib/supabase/server";
import { claimForAnalysis, completeJob, failJob } from "@/feature/jobs/repo";
import { parseYoutube } from "@/feature/jobs/youtube";
import type { Job } from "@/feature/jobs/types";
import { analyzeVideo, analyzeYoutube } from "@/feature/analysis/analyze";

export const maxDuration = 300;

async function run(job: Job) {
  if (job.source_type === "youtube") {
    const parsed = parseYoutube(job.source_url ?? "");
    if (!parsed) throw new Error("유튜브 주소가 올바르지 않습니다.");
    return analyzeYoutube(parsed.url);
  }
  const { data: video, error } = await createServerClient().storage.from(VIDEO_BUCKET).download(job.file_path!);
  if (error || !video) throw new Error("업로드된 영상을 찾지 못했습니다.");
  return analyzeVideo(video, job.file_name!, job.mime_type!);
}

function userMessage(job: Job, message: string) {
  if (job.source_type === "youtube" && /PERMISSION_DENIED|403/.test(message)) {
    return "이 유튜브 영상은 분석할 수 없습니다. 공개된 영상인지 확인해 주세요.";
  }
  return "분석하지 못했습니다. 다른 영상으로 다시 시도해 주세요.";
}

export async function POST(_req: NextRequest, ctx: RouteContext<"/api/jobs/[id]/analyze">) {
  const { id } = await ctx.params;
  const job = await claimForAnalysis(id);
  if (!job) return NextResponse.json({ error: "이미 분석 중이거나 없는 작업입니다." }, { status: 409 });

  try {
    const { transcript, result, usage } = await run(job);
    await completeJob(id, transcript, result, usage);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[analyze]", id, message);
    await failJob(id, message);
    return NextResponse.json({ error: userMessage(job, message) }, { status: 500 });
  }
}
