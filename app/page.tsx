import { Body } from "@/ui/layout/Body";
import { LinkForm } from "@/feature/youtube/LinkForm";

const STEPS = [
  { tag: "A", title: "기존 방식", text: "음성 대본만 보고 내용을 설명하는 제목" },
  { tag: "B", title: "후킹 문구", text: "같은 대본으로 시청자를 멈추게 하는 제목" },
  { tag: "B'", title: "화면 분석", text: "영상 화면까지 직접 보고 만든 제목" },
];

export default function Home() {
  return (
    <Body className="flex flex-col items-center text-center">
      <span className="rounded-full bg-fg px-4 py-1.5 text-sm font-bold text-white">쇼더스 개선 가설 검증</span>
      <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-6xl">
        유튜브 링크로
        <br />
        <span className="underline decoration-brand/25 decoration-[14px] underline-offset-[-4px]">쇼츠 제목</span> 비교
      </h1>
      <p className="mt-4 max-w-xl text-mute">
        음성만 듣고 만든 제목과 화면까지 보고 만든 제목이 어떻게 다른지 확인합니다. 워터마크 크기와 예상 소요 시간 안내도 함께 봅니다.
      </p>

      <div className="mt-10 w-full max-w-2xl text-left">
        <LinkForm />
        <p className="mt-3 text-center text-sm text-mute">공개된 유튜브 영상만 분석합니다. 영상은 앞 3분까지 봅니다.</p>
      </div>

      <div className="mt-14 grid w-full max-w-3xl gap-3 text-left sm:grid-cols-3">
        {STEPS.map((s) => (
          <div key={s.tag} className="rounded-card border border-line bg-panel p-4">
            <p className="text-sm font-bold text-brand">{s.tag}</p>
            <p className="mt-1 font-bold">{s.title}</p>
            <p className="mt-1 text-sm text-mute">{s.text}</p>
          </div>
        ))}
      </div>
    </Body>
  );
}
