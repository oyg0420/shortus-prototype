import "server-only";
import { GoogleGenAI, FileState, createPartFromUri, type Part } from "@google/genai";

// 모델 이름은 이 파일에서만 읽는다. -latest 별칭은 대상이 바뀌어 쓰지 않는다
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const POLL_MS = 1_500;

export type Usage = { inputTokens: number; outputTokens: number; totalTokens: number };

function client() {
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY ?? "" });
}

export type UploadedVideo = { name: string; uri: string; mimeType: string };

// Files API 업로드. config에 httpOptions를 넣으면 업로드 엔드포인트가 404로 실패하므로
// 시간 제한은 abortSignal로만 건다
export async function uploadVideo(file: Blob, mimeType: string, signal: AbortSignal): Promise<UploadedVideo> {
  const ai = client();
  let uploaded = await ai.files.upload({ file, config: { mimeType, abortSignal: signal } });
  while (uploaded.state === FileState.PROCESSING) {
    await new Promise((r) => setTimeout(r, POLL_MS));
    if (signal.aborted) throw new Error("Gemini 파일 준비 시간이 지났습니다.");
    uploaded = await ai.files.get({ name: uploaded.name!, config: { abortSignal: signal } });
  }
  if (uploaded.state !== FileState.ACTIVE || !uploaded.uri || !uploaded.name) {
    throw new Error(`Gemini 파일을 쓸 수 없습니다 (${uploaded.state})`);
  }
  return { name: uploaded.name, uri: uploaded.uri, mimeType };
}

export async function deleteVideo(name: string) {
  try {
    await client().files.delete({ name, config: { abortSignal: AbortSignal.timeout(30_000) } });
  } catch (e) {
    console.warn("[gemini] 파일 삭제 실패", e);
  }
}

export function videoPart(video: UploadedVideo): Part {
  return createPartFromUri(video.uri, video.mimeType);
}

// 공개 유튜브 영상은 내려받지 않고 주소를 그대로 넘긴다. 비용을 묶으려고 앞부분만 보게 한다.
// 비공개, 연령 제한 등 일부 영상은 403 PERMISSION_DENIED로 실패한다(2026-12-13 확인)
export function youtubePart(url: string, maxSec: number): Part {
  return { fileData: { fileUri: url }, videoMetadata: { endOffset: `${maxSec}s` } };
}

// JSON 스키마에 맞는 답을 받는다. parts에 영상이 있으면 화면까지 본다
export async function generateJson<T>(parts: (string | Part)[], schema: object, signal: AbortSignal) {
  const res = await client().models.generateContent({
    model: MODEL,
    contents: [{ role: "user", parts: parts.map((p) => (typeof p === "string" ? { text: p } : p)) }],
    config: { responseMimeType: "application/json", responseJsonSchema: schema, abortSignal: signal },
  });
  const text = res.text;
  if (!text) throw new Error("Gemini 응답이 비어 있습니다.");
  const usage: Usage = {
    inputTokens: res.usageMetadata?.promptTokenCount ?? 0,
    outputTokens: res.usageMetadata?.candidatesTokenCount ?? 0,
    totalTokens: res.usageMetadata?.totalTokenCount ?? 0,
  };
  return { data: JSON.parse(text) as T, usage, model: MODEL };
}
