import { Body } from "@/ui/layout/Body";

export default function Home() {
  return (
    <Body>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">영상을 올리면 제목을 비교합니다.</h1>
      <p className="mt-3 text-mute">음성만 본 제목과 화면까지 본 제목이 어떻게 다른지 확인합니다.</p>
    </Body>
  );
}
