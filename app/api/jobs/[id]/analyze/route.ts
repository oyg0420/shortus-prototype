import { NextResponse, type NextRequest } from "next/server";
import { claimForAnalysis, completeJob, failJob } from "@/feature/jobs/repo";
import { parseYoutube } from "@/feature/jobs/youtube";
import { analyzeYoutube } from "@/feature/analysis/analyze";

export const maxDuration = 300;

function userMessage(message: string) {
  if (/PERMISSION_DENIED|403/.test(message)) return "이 유튜브 영상은 분석할 수 없습니다. 공개된 영상인지 확인해 주세요.";
  return "분석하지 못했습니다. 다른 영상으로 다시 시도해 주세요.";
}

export async function POST(_req: NextRequest, ctx: RouteContext<"/api/jobs/[id]/analyze">) {
  const { id } = await ctx.params;
  const job = await claimForAnalysis(id);
  if (!job) return NextResponse.json({ error: "이미 분석 중이거나 없는 작업입니다." }, { status: 409 });

  try {
    const parsed = parseYoutube(job.source_url);
    if (!parsed) throw new Error("유튜브 주소가 올바르지 않습니다.");
    const { transcript, result, usage } = await analyzeYoutube(parsed.url);
    await completeJob(id, transcript, result, usage);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[analyze]", id, message);
    await failJob(id, message);
    return NextResponse.json({ error: userMessage(message) }, { status: 500 });
  }
}
