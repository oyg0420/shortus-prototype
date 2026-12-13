import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, VIDEO_BUCKET } from "@/lib/supabase/server";
import { claimForAnalysis, completeJob, failJob } from "@/feature/jobs/repo";
import { analyzeVideo } from "@/feature/analysis/analyze";

export const maxDuration = 300;

export async function POST(_req: NextRequest, ctx: RouteContext<"/api/jobs/[id]/analyze">) {
  const { id } = await ctx.params;
  const job = await claimForAnalysis(id);
  if (!job) return NextResponse.json({ error: "이미 분석 중이거나 없는 작업입니다." }, { status: 409 });

  try {
    const { data: video, error } = await createServerClient().storage.from(VIDEO_BUCKET).download(job.file_path);
    if (error || !video) throw new Error("업로드된 영상을 찾지 못했습니다.");

    const { transcript, result, usage } = await analyzeVideo(video, job.file_name, job.mime_type);
    await completeJob(id, transcript, result, usage);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[analyze]", id, message);
    await failJob(id, message);
    return NextResponse.json({ error: "분석하지 못했습니다. 다른 영상으로 다시 시도해 주세요." }, { status: 500 });
  }
}
