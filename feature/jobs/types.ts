import type { Usage } from "@/lib/ai/gemini";

export type JobStatus = "uploading" | "analyzing" | "done" | "failed";
export type Transcript = { text: string };

// 실험과 그룹. /admin에서 실험마다 A, B, 반반을 고르고, 작업을 만들 때 그룹을 배정한다
export const EXPERIMENTS = ["watermark", "hook", "visual", "eta"] as const;
export type ExperimentKey = (typeof EXPERIMENTS)[number];
export type Variant = "A" | "B";
export type Variants = Record<ExperimentKey, Variant>;

// 쇼츠 위 제목 두 줄(작은 윗줄, 큰 아랫줄)
export type TitlePair = { top: string; main: string };

export type CandidateTitles = {
  transcriptDesc: TitlePair; // 대본만, 설명형 (기존 방식)
  transcriptHook: TitlePair; // 대본만, MZ 후킹 (가설 1-2)
  videoDesc: TitlePair; // 화면까지, 설명형
  videoHook: TitlePair; // 화면까지, MZ 후킹 (가설 1-2 + 1-3)
};

// 30초 안팎의 쇼츠 후보. 유튜브 플레이어를 start, end로 재생한다
export type Candidate = { start: number; end: number; caption: string; titles: CandidateTitles };

export type JobResult = {
  version: 2;
  candidates: Candidate[];
  hasSpeech: boolean;
  visualNotes: string;
  model: string;
};

export type JobUsage = {
  // 받아쓰기, (나) 영상을 본 호출, (가) 대본만 쓴 호출. 1-3의 비용 비교에 쓴다
  transcribe: Usage;
  textOnly: Usage;
  withVideo: Usage;
  transcribeMs: number;
  textMs: number;
  videoMs: number;
};

export type Job = {
  id: string;
  status: JobStatus;
  source_url: string;
  estimated_sec: number;
  started_at: string | null;
  finished_at: string | null;
  transcript: Transcript | null;
  result: JobResult | null;
  usage: JobUsage | null;
  error: string | null;
  visitor_id: string | null;
  is_example: boolean;
  variants: Partial<Variants>;
  created_at: string;
};

// 그룹에 맞는 제목. 1-3(visual)이 입력을, 1-2(hook)가 말투를 정한다
export function titleFor(c: Candidate, v: Partial<Variants>): TitlePair {
  const source = v.visual === "B" ? "video" : "transcript";
  const tone = v.hook === "B" ? "Hook" : "Desc";
  return c.titles[`${source}${tone}` as keyof CandidateTitles];
}
