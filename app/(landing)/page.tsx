import Link from "next/link";
import { LinkForm } from "@/feature/youtube/LinkForm";
import { listExamples } from "@/feature/jobs/repo";
import { parseYoutube } from "@/feature/jobs/youtube";
import type { JobResult } from "@/feature/jobs/types";

// 예시 결과는 /admin에서 지정하므로 요청마다 읽는다
export const dynamic = "force-dynamic";

const PHONES = [
  { tag: "VLOG", line1: "이 노을", line2: "보러 왔어요", user: "@trip.daily", views: "조회수 8.7만", tone: "from-[#5b6b5e] via-[#2e3a33] to-[#141a17]", tilt: "-rotate-[8deg] translate-y-6" },
  { tag: "HIGHLIGHT", line1: "1 대 3,", line2: "이걸 뒤집네", user: "@clutch.room", views: "조회수 24.1만", tone: "from-[#3c4a5c] via-[#1d2633] to-[#0d1118]", tilt: "z-10 scale-105" },
  { tag: "BEAUTY", line1: "내추럴", line2: "데일리 룩", user: "@note", views: "조회수 5.2만", tone: "from-[#6b5246] via-[#3a2a24] to-[#171110]", tilt: "rotate-[8deg] translate-y-6" },
];

export default async function Home() {
  const examples = await listExamples().catch(() => []);
  return (
    <main className="flex-1">
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 top-0 h-[600px] w-[700px] rounded-full bg-brand/10 blur-[120px]" />
        <div className="relative mx-auto grid max-w-wrap items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_520px] lg:py-24">
          <div id="start">
            <p className="flex items-center gap-2 font-mono text-sm tracking-[0.2em] text-brand">
              <span className="size-2.5 rounded-full bg-brand shadow-[0_0_12px_var(--color-brand)]" />
              AI 쇼츠 메이커
            </p>
            <h1 className="mt-6 text-[52px] font-black leading-[1.08] tracking-tight sm:text-7xl">
              쇼츠, 이제
              <br />
              <span className="relative text-dim">
                만들지
                <span className="absolute inset-x-[-4px] top-1/2 h-[6px] -rotate-3 rounded-full bg-brand" />
              </span>{" "}
              말고
              <br />
              <span className="text-hot-gradient">맡기세요.</span>
            </h1>
            <p className="mt-7 max-w-md text-lg leading-relaxed text-mute">
              링크 하나면 끝. 쇼더스가 하이라이트를 찾아 30초 쇼츠 후보 3개와 제목을 만듭니다.
            </p>
            <div className="mt-8 max-w-xl">
              <LinkForm />
            </div>
            <p className="mt-4 text-sm text-dim">공개된 유튜브 영상의 앞 3분에서 하이라이트를 찾습니다.</p>
          </div>

          <div className="hidden lg:block">
            <div className="flex justify-center -space-x-10">
              {PHONES.map((p) => (
                <div
                  key={p.tag}
                  className={`relative aspect-[9/16] w-44 overflow-hidden rounded-[26px] border-[5px] border-black bg-gradient-to-b ${p.tone} shadow-2xl ${p.tilt}`}
                >
                  <span className={`absolute left-3 top-4 rounded-md px-2 py-1 font-mono text-[10px] font-bold ${p.tag === "HIGHLIGHT" ? "bg-brand text-white" : "bg-black/50 text-white"}`}>
                    {p.tag}
                  </span>
                  <div className="absolute inset-x-3 bottom-14 text-white">
                    <p className="text-xs font-bold">{p.line1}</p>
                    <p className="text-lg font-black leading-tight text-warning">{p.line2}</p>
                  </div>
                  <div className="absolute inset-x-3 bottom-4 text-[10px] text-white/80">
                    <p className="font-bold">{p.user}</p>
                    <p>{p.views}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {examples.length > 0 && (
        <section id="examples" className="border-t border-line">
          <div className="mx-auto max-w-wrap px-4 py-14 sm:px-6">
            <h2 className="text-2xl font-black tracking-tight">예시 결과</h2>
            <p className="mt-2 text-mute">미리 만들어 둔 결과입니다. 누르면 결과 화면을 바로 볼 수 있습니다.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {examples.map((job) => {
                const yt = parseYoutube(job.source_url);
                const first = (job.result as JobResult | null)?.candidates?.[0];
                if (!yt || !first) return null;
                return (
                  <Link key={job.id} href={`/jobs/${job.id}`} className="group overflow-hidden rounded-card border border-line bg-panel">
                    <span
                      className="block aspect-video bg-cover bg-center transition-transform group-hover:scale-[1.02]"
                      style={{ backgroundImage: `url(https://i.ytimg.com/vi/${yt.id}/hqdefault.jpg)` }}
                    />
                    <span className="block p-4">
                      <span className="block text-sm text-mute">{first.titles.videoHook.top}</span>
                      <span className="mt-1 block text-lg font-bold">{first.titles.videoHook.main}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
