import { notFound } from "next/navigation";
import { Body } from "@/ui/layout/Body";
import { ButtonLink } from "@/ui/Button";
import { createServerClient, VIDEO_BUCKET } from "@/lib/supabase/server";
import { getJob } from "@/feature/jobs/repo";
import { parseYoutube } from "@/feature/jobs/youtube";
import { WatermarkPreview } from "@/feature/watermark/WatermarkPreview";
import { TitleCompare } from "@/feature/analysis/TitleCompare";

function seconds(from: string, to: string) {
  return Math.round((new Date(to).getTime() - new Date(from).getTime()) / 1000);
}

export default async function JobPage({ params }: PageProps<"/jobs/[id]">) {
  const { id } = await params;
  const job = await getJob(id).catch(() => null);
  if (!job) notFound();

  if (job.status !== "done" || !job.result) {
    return (
      <Body>
        <p className="text-lg font-bold">{job.status === "failed" ? "분석하지 못했습니다." : "아직 분석 중입니다."}</p>
        <p className="mt-2 text-mute">{job.status === "failed" ? "다른 영상으로 다시 시도해 주세요." : "잠시 뒤 새로고침해 주세요."}</p>
        <ButtonLink href="/" variant="ghost" size="sm" className="mt-6">
          처음으로
        </ButtonLink>
      </Body>
    );
  }

  const youtube = job.source_type === "youtube" ? parseYoutube(job.source_url ?? "") : null;
  const signed = job.file_path
    ? (await createServerClient().storage.from(VIDEO_BUCKET).createSignedUrl(job.file_path, 60 * 60)).data
    : null;
  const source = youtube
    ? ({ kind: "youtube", id: youtube.id, shorts: youtube.shorts } as const)
    : signed?.signedUrl
      ? ({ kind: "file", src: signed.signedUrl } as const)
      : null;
  // 2-2: 작업을 만든 순간(업로드 시작)부터 분석이 끝난 순간까지
  const actualSec = job.finished_at ? seconds(job.created_at, job.finished_at) : null;

  return (
    <Body>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-mute">{job.file_name ?? job.source_url}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">결과 비교</h1>
        </div>
        {actualSec !== null && (
          <p className="font-mono text-sm tabular-nums text-mute">
            예상 {job.estimated_sec}초, 실제 {actualSec}초
          </p>
        )}
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[320px_1fr]">
        <section aria-label="워터마크 비교">
          <h2 className="mb-3 text-sm font-bold text-mute">워터마크 (가설 1-1)</h2>
          {source ? <WatermarkPreview source={source} /> : <p className="text-sm text-mute">영상을 불러오지 못했습니다.</p>}
        </section>
        <section aria-label="제목 비교">
          <h2 className="mb-3 text-sm font-bold text-mute">제목 (가설 1-2, 1-3)</h2>
          <TitleCompare result={job.result} usage={job.usage} />
          {job.transcript?.text && (
            <details className="mt-3 rounded-card border border-line bg-panel p-4 text-sm">
              <summary className="cursor-pointer font-bold text-mute">음성 대본 보기</summary>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed">{job.transcript.text}</p>
            </details>
          )}
        </section>
      </div>
    </Body>
  );
}
