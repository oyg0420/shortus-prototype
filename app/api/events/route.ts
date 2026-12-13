import { NextResponse, type NextRequest } from "next/server";
import { EVENT_NAMES, type EventName } from "@/feature/experiments/config";
import { recordEvent } from "@/feature/experiments/repo";
import { visitorId } from "@/feature/experiments/visitor";

const UUID = /^[0-9a-f-]{36}$/i;

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { name?: unknown; jobId?: unknown; value?: unknown };
  const name = String(body.name ?? "") as EventName;
  if (!EVENT_NAMES.includes(name)) return NextResponse.json({ error: "알 수 없는 행동입니다." }, { status: 400 });
  const jobId = typeof body.jobId === "string" && UUID.test(body.jobId) ? body.jobId : null;
  const value = typeof body.value === "number" && Number.isFinite(body.value) ? body.value : undefined;

  await recordEvent({ jobId, visitorId: await visitorId(), name, value });
  return NextResponse.json({ ok: true });
}
