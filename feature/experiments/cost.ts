import type { JobUsage } from "@/feature/jobs/types";
import { MAX_DURATION_SEC } from "@/feature/jobs/limits";

// 비용 계산 가정. 공식 가격표로 확인하지 못한 값이라 /admin에 가정으로 표시한다(2026-12-13)
// - Gemini 3.5 Flash: 입력 $1.50, 출력 $9.00 / 1M 토큰 (여러 가격 계산 사이트가 같은 값. ai.google.dev/pricing에서 확인 필요)
// - 오디오 토큰: 초당 25토큰 (Google 가격표 각주. 3.5 Flash에 그대로 적용되는지 확인 필요)
// - 환율: 1달러 1,450원
export const PRICE = { inputPerM: 1.5, outputPerM: 9, audioTokensPerSec: 25, krwPerUsd: 1450 };

export type Tokens = { input: number; output: number };

export function costKrw(t: Tokens) {
  return ((t.input * PRICE.inputPerM + t.output * PRICE.outputPerM) / 1_000_000) * PRICE.krwPerUsd;
}

const add = (a: Tokens, b: Tokens): Tokens => ({ input: a.input + b.input, output: a.output + b.output });

// 작업 하나의 방식별 토큰.
// - 대본 기반(실측): 이 프로토타입은 유튜브를 내려받지 않아 받아쓰기도 영상으로 했다(화면 토큰 포함)
// - 대본 기반(운영 가정): 실제 서비스처럼 소리만 받아쓴다고 보고, 받아쓰기 입력을 앞 3분 오디오 토큰으로 바꾼다
// - 영상 기반: 화면을 보고 하이라이트와 제목을 만든 호출
export function tokensByApproach(u: JobUsage) {
  const transcribe = { input: u.transcribe.inputTokens, output: u.transcribe.outputTokens };
  const text = { input: u.textOnly.inputTokens, output: u.textOnly.outputTokens };
  const video = { input: u.withVideo.inputTokens, output: u.withVideo.outputTokens };
  const audioOnly = { input: PRICE.audioTokensPerSec * MAX_DURATION_SEC, output: transcribe.output };
  return {
    transcriptMeasured: add(transcribe, text),
    transcriptAudio: add(audioOnly, text),
    video,
  };
}
