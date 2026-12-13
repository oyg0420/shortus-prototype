// 분석이 끝날 때까지 기다린다. 실패하면 서버가 준 안내 문장으로 던진다
export async function runAnalysis(jobId: string) {
  const res = await fetch(`/api/jobs/${jobId}/analyze`, { method: "POST" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? "분석하지 못했습니다.");
  }
}
