import { Body } from "@/ui/layout/Body";
import { LoginForm } from "@/feature/auth/LoginForm";
import { safeNext } from "@/feature/auth/next";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = safeNext(typeof params.next === "string" ? params.next : null);
  const failed = params.error === "link";

  return (
    <Body className="flex justify-center">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-extrabold tracking-tight">무료 가입하고 저장하기</h1>
        <p className="mt-2 text-sm text-mute">이메일로 받은 링크를 누르면 가입과 로그인이 함께 됩니다.</p>
        {failed && <p className="mt-4 text-sm text-danger">링크가 만료되었거나 올바르지 않습니다. 다시 받아 주세요.</p>}
        <div className="mt-6">
          <LoginForm next={next} />
        </div>
      </div>
    </Body>
  );
}
