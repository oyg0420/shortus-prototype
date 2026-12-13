// 로그인 없는 공개 데모라 Gemini가 보는 길이를 묶는다. 긴 영상은 앞부분만 본다
export const MAX_DURATION_SEC = 180;

// 2-2: 예상 소요 시간. 유튜브는 길이를 미리 알 수 없어 고정값으로 안내한다.
// 후보 3개를 만드는 흐름의 실측(2026-12-13)이 24초였다. 실제 기록(jobs.created_at, finished_at)을 보고 맞춘다
export const YOUTUBE_ESTIMATED_SEC = 25;

export function dailyJobLimit() {
  const n = Number(process.env.DAILY_JOB_LIMIT);
  return Number.isFinite(n) && n > 0 ? n : 50;
}
