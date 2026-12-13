import "server-only";
import { generateJson, youtubePart } from "@/lib/ai/gemini";
import type { Candidate, JobResult, JobUsage, TitlePair, Transcript } from "@/feature/jobs/types";
import { MAX_DURATION_SEC } from "@/feature/jobs/limits";
import {
  TRANSCRIBE_PROMPT,
  highlightPrompt,
  highlightSchema,
  transcribeSchema,
  transcriptTitlesPrompt,
  transcriptTitlesSchema,
} from "./prompts";

// 분석 전체 마감. 라우트 maxDuration(300초) 안에서 저장할 여유를 남긴다
const DEADLINE_MS = 270_000;

async function timed<T>(fn: () => Promise<T>) {
  const start = Date.now();
  const value = await fn();
  return { value, ms: Date.now() - start };
}

type Line = { start: number; text: string };
type Segment = { start: number; end: number; caption: string; videoDesc: TitlePair; videoHook: TitlePair };

const EMPTY: TitlePair = { top: "", main: "" };

// 유튜브 링크 → 30초 안팎 쇼츠 후보 3개. 받아쓰기와 하이라이트 고르기(화면)를 동시에 하고,
// 고른 구간마다 대본만으로 제목을 다시 쓴다(기존 방식 재현)
export async function analyzeYoutube(url: string) {
  const signal = AbortSignal.timeout(DEADLINE_MS);
  const video = youtubePart(url, MAX_DURATION_SEC);

  const [stt, visual] = await Promise.all([
    timed(() => generateJson<{ lines: Line[] }>([video, TRANSCRIBE_PROMPT], transcribeSchema, signal)),
    timed(() =>
      generateJson<{ segments: Segment[]; visualNotes: string }>([video, highlightPrompt(MAX_DURATION_SEC)], highlightSchema, signal),
    ),
  ]);

  const lines = stt.value.data.lines.filter((l) => l.text.trim() !== "");
  const segments = visual.value.data.segments
    .filter((s) => Number.isFinite(s.start) && s.end > s.start)
    .slice(0, 3);
  if (segments.length === 0) throw new Error("하이라이트 구간을 고르지 못했습니다.");

  const text = await timed(() =>
    generateJson<{ titles: { transcriptDesc: TitlePair; transcriptHook: TitlePair }[] }>(
      [transcriptTitlesPrompt(lines, segments)],
      transcriptTitlesSchema,
      signal,
    ),
  );

  const candidates: Candidate[] = segments.map((s, i) => ({
    start: Math.max(0, Math.round(s.start)),
    end: Math.round(s.end),
    caption: s.caption,
    titles: {
      transcriptDesc: text.value.data.titles[i]?.transcriptDesc ?? EMPTY,
      transcriptHook: text.value.data.titles[i]?.transcriptHook ?? EMPTY,
      videoDesc: s.videoDesc,
      videoHook: s.videoHook,
    },
  }));

  const transcript: Transcript = { text: lines.map((l) => l.text).join("\n") };
  const result: JobResult = {
    version: 2,
    candidates,
    hasSpeech: lines.length > 0,
    visualNotes: visual.value.data.visualNotes,
    model: text.value.model,
  };
  const usage: JobUsage = {
    transcribe: stt.value.usage,
    textOnly: text.value.usage,
    withVideo: visual.value.usage,
    transcribeMs: stt.ms,
    textMs: text.ms,
    videoMs: visual.ms,
  };
  return { transcript, result, usage };
}
