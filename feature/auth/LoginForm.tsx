"use client";

import { useState, type FormEvent } from "react";
import { createBrowserClient } from "@/lib/supabase/browser";
import { Button } from "@/ui/Button";

// 이메일 매직 링크. 비밀번호 없이 메일의 링크를 누르면 가입과 로그인이 함께 된다
export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setState("sending");
    const redirect = new URL("/auth/callback", window.location.origin);
    redirect.searchParams.set("next", next);
    const { error } = await createBrowserClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirect.toString() },
    });
    if (error) {
      setError(
        error.status === 429 ? "메일을 너무 자주 보냈습니다. 잠시 뒤 다시 시도해 주세요." : "메일을 보내지 못했습니다. 주소를 확인해 주세요.",
      );
      setState("idle");
      return;
    }
    setState("sent");
  }

  if (state === "sent") {
    return (
      <div className="rounded-card bg-panel-2 p-5 text-center">
        <p className="font-bold">{email}로 로그인 링크를 보냈습니다.</p>
        <p className="mt-1 text-sm text-mute">메일의 링크를 누르면 결과 화면으로 돌아가 저장됩니다.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <label htmlFor="email" className="text-sm font-bold">
        이메일
      </label>
      <input
        id="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="h-12 rounded-xl border border-line bg-panel px-4 focus:border-brand focus:outline-none"
      />
      <Button type="submit" disabled={state === "sending"}>
        {state === "sending" ? "보내는 중" : "로그인 링크 받기"}
      </Button>
      {error && <p className="text-sm text-danger">{error}</p>}
    </form>
  );
}
