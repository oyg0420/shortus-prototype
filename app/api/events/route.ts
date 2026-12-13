import { NextResponse, type NextRequest } from "next/server";
import { EVENT_NAMES, type EventName } from "@/feature/experiments/config";
import { hasEvent, recordEvent } from "@/feature/experiments/repo";
import { visitorId } from "@/feature/experiments/visitor";
import { getJobOwner } from "@/feature/jobs/repo";

const UUID = /^[0-9a-f-]{36}$/i;
// 같은 작업에서 여러 번 눌러도 지표에는 한 번만 넣는 행동
const ONCE: EventName[] = ["result_view", "download_click", "watermark_free_click", "pricing_view", "checkout_click", "checkout_complete", "rating"];

// 행동 기록. 지표를 부풀리지 못하게 자기 방문자 쿠키로 만든 작업의 행동만 받는다.
// 예시 결과처럼 남이 만든 작업을 볼 때의 행동은 조용히 버린다
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { name?: unknown; jobId?: unknown; value?: unknown };
  const name = String(body.name ?? "") as EventName;
  if (!EVENT_NAMES.includes(name)) return NextResponse.json({ error: "알 수 없는 행동입니다." }, { status: 400 });
  const jobId = typeof body.jobId === "string" && UUID.test(body.jobId) ? body.jobId : null;
  const value = typeof body.value === "number" && Number.isFinite(body.value) ? body.value : undefined;

  const visitor = await visitorId();
  if (!visitor || !jobId) return NextResponse.json({ ok: true, recorded: false });
  const job = await getJobOwner(jobId);
  if (!job || job.visitor_id !== visitor) return NextResponse.json({ ok: true, recorded: false });
  if (ONCE.includes(name) && (await hasEvent(jobId, visitor, name))) return NextResponse.json({ ok: true, recorded: false });

  await recordEvent({ jobId, visitorId: visitor, name, value });
  return NextResponse.json({ ok: true, recorded: true });
}
