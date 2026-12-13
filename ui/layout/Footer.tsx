import { GITHUB_URL } from "@/ui/layout/links";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-wrap flex-col gap-2 px-4 py-8 text-[13px] text-dim sm:flex-row sm:justify-between sm:px-6">
        <p>쇼더스 제품 개선 과제를 위한 프로토타입입니다. 쇼더스 공식 서비스가 아닙니다.</p>
        <p>
          작성자 오윤구.{" "}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="text-mute hover:text-fg">
            소스 코드
          </a>
        </p>
      </div>
    </footer>
  );
}
