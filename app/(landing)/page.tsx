import { LinkForm } from "@/feature/youtube/LinkForm";

const CHIPS = ["YouTube", "영상 파일", "블로그, 기사", "한국어, 영어, 일본어"];

const PHONES = [
  { tag: "VLOG", line1: "이 노을", line2: "보러 왔어요", user: "@trip.daily", views: "조회수 8.7만", tone: "from-[#5b6b5e] via-[#2e3a33] to-[#141a17]", tilt: "-rotate-[8deg] translate-y-6" },
  { tag: "HIGHLIGHT", line1: "1 대 3,", line2: "이걸 뒤집네", user: "@clutch.room", views: "조회수 24.1만", tone: "from-[#3c4a5c] via-[#1d2633] to-[#0d1118]", tilt: "z-10 scale-105" },
  { tag: "BEAUTY", line1: "내추럴", line2: "데일리 룩", user: "@note", views: "조회수 5.2만", tone: "from-[#6b5246] via-[#3a2a24] to-[#171110]", tilt: "rotate-[8deg] translate-y-6" },
];

const STATS = [
  { value: "3,891,114", label: "쇼더스로 만든 쇼츠의 누적 조회수" },
  { value: "18,287", label: "쇼더스로 완성된 쇼츠" },
  { value: "2,000억+", label: "유튜브 쇼츠 하루 재생 수" },
  { value: "월 1,136억 분", label: "한국인 월간 유튜브 사용시간" },
];

export default function Home() {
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
            <div className="mt-5 flex flex-wrap gap-2">
              {CHIPS.map((c, i) => (
                <span
                  key={c}
                  className={`rounded-full border border-line px-4 py-2 text-sm ${i === 0 ? "text-fg" : "text-dim line-through decoration-dim/40"}`}
                  title={i === 0 ? undefined : "이 프로토타입은 유튜브 링크만 받습니다"}
                >
                  {c}
                </span>
              ))}
            </div>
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
            <div className="relative mt-8 rounded-card border border-line bg-panel p-4 font-mono text-xs">
              <div className="flex justify-between text-mute">
                <span>주말_생방송_다시보기.mp4 03:12:40</span>
                <span className="text-amber">구간 01:24:46</span>
              </div>
              <div className="relative mt-4 flex h-12 items-end gap-[3px] overflow-hidden rounded-md bg-panel-2 px-2 py-2">
                {Array.from({ length: 64 }, (_, i) => (
                  <span
                    key={i}
                    className={`flex-1 rounded-sm ${i >= 27 && i < 35 ? "bg-brand" : "bg-dim/50"}`}
                    style={{ height: `${25 + ((i * 37) % 70)}%` }}
                  />
                ))}
                <span className="absolute inset-y-1 left-[42%] w-[13%] rounded-md border-2 border-brand" />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-md border border-amber/40 px-2 py-1 text-amber">명장면 00:31:02</span>
                <span className="rounded-md border border-brand/60 px-2 py-1 text-brand">역전 순간 01:24:47</span>
                <span className="rounded-md border border-amber/40 px-2 py-1 text-amber">웃음 터진 리액션 02:20:15</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-wrap grid-cols-2 px-4 sm:px-6 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <div key={s.label} className={`px-4 py-10 ${i > 0 ? "lg:border-l lg:border-line" : ""}`}>
              <p className="text-3xl font-black tracking-tight sm:text-4xl">{s.value}</p>
              <p className="mt-2 text-sm text-mute">{s.label}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
