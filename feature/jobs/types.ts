import type { Usage } from "@/lib/ai/gemini";

export type JobStatus = "uploading" | "analyzing" | "done" | "failed";
export type Transcript = { text: string };

export type TitleSet = {
  // A: 대본만 보고 내용을 설명하는 제목 (기존 방식 재현)
  descriptive: string;
  // B: 대본만 보고 호기심을 끄는 제목 (가설 1-2)
  hook: string;
  // B': 영상을 직접 보고 호기심을 끄는 제목 (가설 1-3)
  visualHook: string;
  // B'가 화면에서 본 것. 비교 화면에서 근거로 보여 준다
  visualNotes: string;
};

export type JobResult = {
  titles: TitleSet;
  hasSpeech: boolean;
  model: string;
};

export type JobUsage = {
  // 받아쓰기, (가) 대본만 넣은 호출, (나) 영상을 넣은 호출. 1-3의 비용 비교에 쓴다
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
  user_id: string | null;
  saved_at: string | null;
  created_at: string;
};
