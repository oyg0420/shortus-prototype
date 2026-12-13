import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, VIDEO_BUCKET } from "@/lib/supabase/server";
import { countJobsToday, createJob } from "@/feature/jobs/repo";
import { ACCEPTED_TYPES, MAX_DURATION_SEC, MAX_FILE_BYTES, dailyJobLimit, estimateSeconds } from "@/feature/jobs/limits";

type Body = { fileName?: unknown; fileSize?: unknown; mimeType?: unknown; durationSec?: unknown };

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

// 작업을 만들고 Storage 서명 업로드 URL을 돌려준다. 영상은 이 라우트를 거치지 않는다
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const fileName = typeof body.fileName === "string" ? body.fileName.slice(0, 200) : "";
  const fileSize = Number(body.fileSize);
  const mimeType = String(body.mimeType ?? "");
  const durationSec = Number(body.durationSec);

  if (!fileName || !Number.isFinite(fileSize) || !Number.isFinite(durationSec)) return bad("파일 정보가 올바르지 않습니다.");
  if (!ACCEPTED_TYPES.includes(mimeType)) return bad("mp4, mov, webm 영상만 올릴 수 있습니다.");
  if (fileSize > MAX_FILE_BYTES) return bad("50MB 이하 영상만 올릴 수 있습니다.");
  if (durationSec <= 0 || durationSec > MAX_DURATION_SEC) return bad("3분 이하 영상만 올릴 수 있습니다.");
  if ((await countJobsToday()) >= dailyJobLimit()) return bad("오늘 분석할 수 있는 횟수를 모두 썼습니다. 내일 다시 시도해 주세요.", 429);

  const ext = mimeType === "video/quicktime" ? "mov" : mimeType === "video/webm" ? "webm" : "mp4";
  const filePath = `${crypto.randomUUID()}.${ext}`;

  const { data, error } = await createServerClient().storage.from(VIDEO_BUCKET).createSignedUploadUrl(filePath);
  if (error) return bad("업로드를 준비하지 못했습니다.", 500);

  const estimatedSec = estimateSeconds(fileSize, durationSec);
  const id = await createJob({ filePath, fileName, fileSize, mimeType, durationSec, estimatedSec });

  return NextResponse.json({ id, path: data.path, token: data.token, estimatedSec });
}
