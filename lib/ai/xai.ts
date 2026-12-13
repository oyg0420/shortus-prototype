import "server-only";

export type Word = { text: string; start: number; end: number };
export type Transcript = { text: string; words: Word[] };

// xAI STT. multipart/form-data로 파일을 올리면 단어별 시각이 붙은 글을 돌려준다.
// Content-Type은 FormData에 맡긴다(손으로 붙이면 boundary가 빠져 400).
// mp4를 그대로 받는다(2026-12-13 확인). 말이 없으면 words 없이 text가 빈 문자열이다
export async function transcribe(file: Blob, fileName: string, signal: AbortSignal): Promise<Transcript> {
  const form = new FormData();
  form.append("file", file, fileName);
  form.append("language", "ko");

  const res = await fetch("https://api.x.ai/v1/stt", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.XAI_API_KEY ?? ""}` },
    body: form,
    signal,
  });
  if (!res.ok) throw new Error(`STT 실패 (${res.status})`);

  const data = (await res.json()) as { text?: unknown; words?: { text?: unknown; start?: unknown; end?: unknown }[] };
  const words = (data.words ?? [])
    .map((w) => ({ text: String(w.text ?? ""), start: Number(w.start), end: Number(w.end) }))
    .filter((w) => w.text !== "" && Number.isFinite(w.start) && Number.isFinite(w.end));

  return { text: typeof data.text === "string" ? data.text.trim() : "", words };
}
