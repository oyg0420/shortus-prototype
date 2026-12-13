// 로그인 없는 공개 데모라 서버와 화면이 같은 한도를 쓴다
export const MAX_FILE_BYTES = 50 * 1024 * 1024;
export const MAX_DURATION_SEC = 180;
export const ACCEPTED_TYPES = ["video/mp4", "video/quicktime", "video/webm"];

// 2-2: 예상 소요 시간. 업로드(파일 크기)와 분석(영상 길이)을 나눠 계산한다.
// 계수는 실제 기록(jobs.started_at, finished_at)을 보고 맞춘다
const UPLOAD_SEC_PER_MB = 0.4;
const BASE_ANALYSIS_SEC = 12;
const ANALYSIS_SEC_PER_VIDEO_SEC = 0.25;

export function estimateSeconds(fileBytes: number, durationSec: number) {
  const upload = (fileBytes / (1024 * 1024)) * UPLOAD_SEC_PER_MB;
  const analysis = BASE_ANALYSIS_SEC + durationSec * ANALYSIS_SEC_PER_VIDEO_SEC;
  return Math.ceil(upload + analysis);
}

// 유튜브는 길이를 미리 알 수 없어 앞 3분만 분석하고, 예상 시간도 3분 기준으로 잡는다
export const YOUTUBE_ESTIMATED_SEC = estimateSeconds(0, MAX_DURATION_SEC);

export function dailyJobLimit() {
  const n = Number(process.env.DAILY_JOB_LIMIT);
  return Number.isFinite(n) && n > 0 ? n : 50;
}
