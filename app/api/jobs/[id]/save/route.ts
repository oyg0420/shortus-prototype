import { NextResponse, type NextRequest } from "next/server";
import { currentUser } from "@/lib/supabase/auth";
import { saveJob } from "@/feature/jobs/repo";

// [무료 가입하고 저장하기]. 로그인한 사용자에게 작업을 연결한다
export async function POST(_req: NextRequest, ctx: RouteContext<"/api/jobs/[id]/save">) {
  const { id } = await ctx.params;
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });

  const saved = await saveJob(id, user.id);
  if (!saved) return NextResponse.json({ error: "저장할 수 없는 작업입니다." }, { status: 409 });
  return NextResponse.json({ ok: true });
}
