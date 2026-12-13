import { NextResponse, type NextRequest } from "next/server";
import { countJobsLastDay, createJob } from "@/feature/jobs/repo";
import { YOUTUBE_ESTIMATED_SEC, dailyJobLimit, ipDailyLimit } from "@/feature/jobs/limits";
import { parseYoutube } from "@/feature/jobs/youtube";
import { ipHash } from "@/feature/jobs/ip";
import { assignVariants } from "@/feature/experiments/repo";
import { visitorId } from "@/feature/experiments/visitor";

const LIMIT_TEXT = "오늘 만들 수 있는 횟수를 모두 썼습니다. 예시 결과를 보시거나 내일 다시 시도해 주세요.";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { url?: unknown };
  const parsed = parseYoutube(String(body.url ?? ""));
  if (!parsed) return NextResponse.json({ error: "유튜브 영상 주소를 확인해 주세요." }, { status: 400 });

  const ip = await ipHash();
  const [total, mine] = await Promise.all([countJobsLastDay(), ip ? countJobsLastDay(ip) : Promise.resolve(0)]);
  if (total >= dailyJobLimit() || mine >= ipDailyLimit()) {
    return NextResponse.json({ error: LIMIT_TEXT }, { status: 429 });
  }

  // 쇼츠 주소였는지는 결과 화면의 플레이어 비율에 쓰므로 원래 형태로 저장한다
  const url = parsed.shorts ? `https://www.youtube.com/shorts/${parsed.id}` : parsed.url;
  const visitor = await visitorId();
  const id = await createJob({
    url,
    estimatedSec: YOUTUBE_ESTIMATED_SEC,
    variants: await assignVariants(visitor),
    visitorId: visitor,
    ipHash: ip,
  });
  return NextResponse.json({ id, estimatedSec: YOUTUBE_ESTIMATED_SEC });
}
