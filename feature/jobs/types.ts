import type { Transcript } from "@/lib/ai/xai";
import type { Usage } from "@/lib/ai/gemini";

export type JobStatus = "uploading" | "analyzing" | "done" | "failed";
export type SourceType = "file" | "youtube";

export type TitleSet = {
  // A: 대본만 보고 내용을 설명하는 제목 (기존 방식 재현)
  descriptive: string;
  // B: 대본만 보고 호기심을 끄는 제목 (가설 1-2)
  hook: string;
  // B': 영상과 대본을 함께 보고 호기심을 끄는 제목 (가설 1-3)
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
  // (가) 대본만 넣은 호출, (나) 영상을 넣은 호출. 1-3의 비용 비교에 쓴다
  // 유튜브는 STT 대신 Gemini가 받아 적으므로 그 호출(transcribe)이 하나 더 있다
  transcribe?: Usage;
  textOnly: Usage;
  withVideo: Usage;
  sttMs: number;
  textMs: number;
  videoMs: number;
};

export type Job = {
  id: string;
  status: JobStatus;
  source_type: SourceType;
  source_url: string | null;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  mime_type: string | null;
  duration_sec: number | null;
  estimated_sec: number;
  started_at: string | null;
  finished_at: string | null;
  transcript: Transcript | null;
  result: JobResult | null;
  usage: JobUsage | null;
  error: string | null;
  created_at: string;
};
