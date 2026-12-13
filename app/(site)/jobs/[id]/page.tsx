import { notFound } from "next/navigation";
import { Body } from "@/ui/layout/Body";
import { ButtonLink } from "@/ui/Button";
import { getJob } from "@/feature/jobs/repo";
import { parseYoutube } from "@/feature/jobs/youtube";
import { youtubeTitle } from "@/feature/jobs/oembed";
import { EXPERIMENTS, type Variants } from "@/feature/jobs/types";
import { Making } from "@/feature/youtube/Making";
import { ResultView } from "./ResultView";

function Message({ title, text }: { title: string; text: string }) {
  return (
    <Body>
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-2 text-mute">{text}</p>
      <ButtonLink href="/" variant="ghost" size="sm" className="mt-6">
        처음으로
      </ButtonLink>
    </Body>
  );
}

// 관리자가 그룹을 바꿔 볼 때 쓰는 주소 값. 예: ?watermark=B&hook=A. 이 화면은 지표에 넣지 않는다
function overrides(query: Record<string, string | string[] | undefined>) {
  const v: Partial<Variants> = {};
  for (const key of EXPERIMENTS) {
    const q = query[key];
    if (q === "A" || q === "B") v[key] = q;
  }
  return v;
}

// 제작 중이면 제작 화면, 끝나면 결과 화면을 그린다
export default async function JobPage({ params, searchParams }: PageProps<"/jobs/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const job = await getJob(id).catch(() => null);
  if (!job) notFound();
  const youtube = parseYoutube(job.source_url);

  if (job.status === "failed" || !youtube) {
    return <Message title="분석하지 못했습니다." text="공개된 다른 유튜브 영상으로 다시 시도해 주세요." />;
  }

  // 관리자 미리보기: 다 만든 작업으로 제작 화면(가설 2-2)을 다시 보여 준다
  if (query.making === "1") {
    return (
      <Body>
        <Making
          jobId={job.id}
          videoId={youtube.id}
          sourceUrl={job.source_url}
          createdAt={job.created_at}
          estimatedSec={job.estimated_sec}
          showEta={query.eta !== "A"}
          claimable={false}
          demo
        />
      </Body>
    );
  }

  if (job.status !== "done" || !job.result) {
    return (
      <Body>
        <Making
          jobId={job.id}
          videoId={youtube.id}
          sourceUrl={job.source_url}
          createdAt={job.created_at}
          estimatedSec={job.estimated_sec}
          showEta={job.variants.eta !== "A"}
          claimable={job.status === "uploading"}
        />
      </Body>
    );
  }

  if (job.result.version !== 2) {
    return <Message title="이전 버전에서 만든 결과입니다." text="새로 만들어 주세요. 지금은 30초 쇼츠 후보 3개를 만듭니다." />;
  }

  const forced = overrides(query);
  const preview = Object.keys(forced).length > 0;
  const sourceTitle = await youtubeTitle(job.source_url);

  return (
    <Body>
      <ResultView
        job={job}
        result={job.result}
        videoId={youtube.id}
        shorts={youtube.shorts}
        sourceTitle={sourceTitle ?? job.source_url}
        variants={{ ...job.variants, ...forced }}
        preview={preview}
      />
    </Body>
  );
}
