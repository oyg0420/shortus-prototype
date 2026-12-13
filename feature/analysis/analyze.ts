import "server-only";
import { generateJson, youtubePart } from "@/lib/ai/gemini";
import type { JobResult, JobUsage, Transcript } from "@/feature/jobs/types";
import { MAX_DURATION_SEC } from "@/feature/jobs/limits";
import {
  TRANSCRIBE_PROMPT,
  textOnlyPrompt,
  textOnlySchema,
  transcribeSchema,
  withVideoPrompt,
  withVideoSchema,
} from "./prompts";

// 분석 전체 마감. 라우트 maxDuration(300초) 안에서 저장할 여유를 남긴다
const DEADLINE_MS = 270_000;

async function timed<T>(fn: () => Promise<T>) {
  const start = Date.now();
  const value = await fn();
  return { value, ms: Date.now() - start };
}

// 유튜브 링크. 내려받지 않으므로 Gemini가 말만 받아 적고(대본), 그 대본으로 A, B를 만든다.
// B'는 받아쓰기를 기다리지 않고 동시에 영상을 직접 보고 듣는다
export async function analyzeYoutube(url: string) {
  const signal = AbortSignal.timeout(DEADLINE_MS);
  const video = youtubePart(url, MAX_DURATION_SEC);

  const visualCall = timed(() =>
    generateJson<{ visualHook: string; visualNotes: string }>([video, withVideoPrompt()], withVideoSchema, signal),
  );
  visualCall.catch(() => {});

  const stt = await timed(() => generateJson<{ transcript: string }>([video, TRANSCRIBE_PROMPT], transcribeSchema, signal));
  const transcript: Transcript = { text: stt.value.data.transcript.trim() };

  const [text, visual] = await Promise.all([
    timed(() =>
      generateJson<{ descriptive: string; hook: string }>([textOnlyPrompt(transcript.text)], textOnlySchema, signal),
    ),
    visualCall,
  ]);

  const result: JobResult = {
    titles: { ...text.value.data, ...visual.value.data },
    hasSpeech: transcript.text !== "",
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
