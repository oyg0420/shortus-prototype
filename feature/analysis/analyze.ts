import "server-only";
import { transcribe, type Transcript } from "@/lib/ai/xai";
import { deleteVideo, generateJson, uploadVideo, videoPart } from "@/lib/ai/gemini";
import type { JobResult, JobUsage } from "@/feature/jobs/types";
import { textOnlyPrompt, textOnlySchema, withVideoPrompt, withVideoSchema } from "./prompts";

// 분석 전체 마감. 라우트 maxDuration(300초) 안에서 저장할 여유를 남긴다
const DEADLINE_MS = 270_000;

async function timed<T>(fn: () => Promise<T>) {
  const start = Date.now();
  const value = await fn();
  return { value, ms: Date.now() - start };
}

export async function analyzeVideo(video: Blob, fileName: string, mimeType: string) {
  const signal = AbortSignal.timeout(DEADLINE_MS);

  // STT와 Gemini 업로드는 서로 기다릴 필요가 없어 동시에 시작한다
  const uploading = uploadVideo(video, mimeType, signal);
  uploading.catch(() => {});
  let uploadedName: string | undefined;

  try {
    const stt = await timed(() => transcribe(video, fileName, signal));
    const transcript: Transcript = stt.value;

    const [text, visual] = await Promise.all([
      timed(() =>
        generateJson<{ descriptive: string; hook: string }>([textOnlyPrompt(transcript.text)], textOnlySchema, signal),
      ),
      timed(async () => {
        const uploaded = await uploading;
        uploadedName = uploaded.name;
        return generateJson<{ visualHook: string; visualNotes: string }>(
          [videoPart(uploaded), withVideoPrompt(transcript.text)],
          withVideoSchema,
          signal,
        );
      }),
    ]);

    const result: JobResult = {
      titles: { ...text.value.data, ...visual.value.data },
      hasSpeech: transcript.words.length > 0,
      model: text.value.model,
    };
    const usage: JobUsage = {
      textOnly: text.value.usage,
      withVideo: visual.value.usage,
      sttMs: stt.ms,
      textMs: text.ms,
      videoMs: visual.ms,
    };
    return { transcript, result, usage };
  } finally {
    const name = uploadedName ?? (await uploading.then((u) => u.name).catch(() => undefined));
    if (name) await deleteVideo(name);
  }
}
