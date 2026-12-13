import { notFound } from "next/navigation";
import { Body } from "@/ui/layout/Body";
import { ButtonLink } from "@/ui/Button";
import { getJob } from "@/feature/jobs/repo";
import { currentUser } from "@/lib/supabase/auth";
import { parseYoutube } from "@/feature/jobs/youtube";
import { Making } from "@/feature/youtube/Making";
import { ResultView } from "./ResultView";

function seconds(from: string, to: string) {
  return Math.round((new Date(to).getTime() - new Date(from).getTime()) / 1000);
}

// 제작 중이면 제작 화면, 끝나면 결과 화면을 그린다
export default async function JobPage({ params, searchParams }: PageProps<"/jobs/[id]">) {
  const { id } = await params;
  const { save } = await searchParams;
  const job = await getJob(id).catch(() => null);
  if (!job) notFound();
  const youtube = parseYoutube(job.source_url);

  if (job.status === "failed" || !youtube) {
    return (
      <Body>
        <p className="text-lg font-bold">분석하지 못했습니다.</p>
        <p className="mt-2 text-mute">공개된 다른 유튜브 영상으로 다시 시도해 주세요.</p>
        <ButtonLink href="/" variant="ghost" size="sm" className="mt-6">
          처음으로
        </ButtonLink>
      </Body>
    );
  }

  if (job.status !== "done" || !job.result) {
    return (
      <Body>
        <Making
          jobId={job.id}
          videoId={youtube.id}
          createdAt={job.created_at}
          estimatedSec={job.estimated_sec}
          claimable={job.status === "uploading"}
        />
      </Body>
    );
  }

  // 2-2: 작업을 만든 순간부터 분석이 끝난 순간까지
  const actualSec = job.finished_at ? seconds(job.created_at, job.finished_at) : null;
  const user = await currentUser();
  return (
    <Body>
      <ResultView
        job={job}
        result={job.result}
        videoId={youtube.id}
        shorts={youtube.shorts}
        actualSec={actualSec}
        loggedIn={user !== null}
        saved={user !== null && job.user_id === user.id}
        autoSave={save === "1"}
      />
    </Body>
  );
}
