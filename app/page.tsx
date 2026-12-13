import { Body } from "@/ui/layout/Body";
import { YoutubeForm } from "@/feature/youtube/YoutubeForm";

export default function Home() {
  return (
    <Body>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">유튜브 링크를 넣으면 제목을 비교합니다.</h1>
        <p className="mt-3 text-mute">음성만 듣고 만든 제목과 화면까지 보고 만든 제목이 어떻게 다른지 확인합니다.</p>
        <div className="mt-8 rounded-card border border-line bg-panel p-5 sm:p-6">
          <YoutubeForm />
        </div>
      </div>
    </Body>
  );
}
