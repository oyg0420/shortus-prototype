"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@/feature/experiments/track";
import { IconCheckCircle, IconGift, IconPlus } from "@/ui/icons";

type Plan = { key: string; name: string; tagline: string; headline: string; price: number; perks: string[]; note?: string; cta: string; featured?: boolean };

const PLANS: Plan[] = [
  {
    key: "pro",
    name: "Pro",
    tagline: "매일 올리는 채널",
    headline: "매일 1편 이상",
    price: 19800,
    perks: ["약 41편/월", "화자 따라가기", "둘이 말하면 위아래로", "원본 자막 가리기"],
    note: "250 크레딧 · 또는 롱폼 입력 75분",
    cta: "한 달 더 받고 Pro 시작",
    featured: true,
  },
  {
    key: "creator",
    name: "Creator",
    tagline: "내 채널 이름으로, 내 목소리로",
    headline: "일주일에 3~4편",
    price: 8900,
    perks: ["약 16편/월", "워터마크 제거", "보이스 디자인·클론", "배경 이미지 생성 (크레딧 차감)"],
    note: "100 크레딧 · 또는 롱폼 입력 30분",
    cta: "구독하기",
  },
  {
    key: "studio",
    name: "Studio",
    tagline: "가장 많이 만드는 채널",
    headline: "하루 7편씩",
    price: 99000,
    perks: ["약 216편/월", "Pro 기능 전부 포함"],
    note: "1,300 크레딧 · 또는 롱폼 입력 390분",
    cta: "구독하기",
  },
];

const won = (n: number) => `${n.toLocaleString()}원`;

// 쇼더스 구독/결제 화면 재현. 결제는 실제로 하지 않고 테스트 결제로 결제율만 기록한다
export function PricingView({ jobId }: { jobId: string | null }) {
  const [checkout, setCheckout] = useState<Plan | null>(null);
  const [paid, setPaid] = useState<Plan | null>(null);
  const viewed = useRef(false);

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    track("pricing_view", jobId);
  });

  function start(plan: Plan) {
    track("checkout_click", jobId);
    setCheckout(plan);
  }

  function pay() {
    if (!checkout) return;
    track("checkout_complete", jobId, checkout.price);
    setPaid(checkout);
    setCheckout(null);
  }

  return (
    <div className="mx-auto max-w-[1100px]">
      <h1 className="text-3xl font-extrabold tracking-tight">
        구독/결제 <span className="ml-2 text-base font-normal text-mute">플랜을 관리하고 결제 이력을 확인하세요.</span>
      </h1>

      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-[22px] border border-brand/40 bg-gradient-to-r from-brand/20 to-panel p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/20 px-3 py-1 text-sm font-bold">
            <IconGift />첫 구독 선물
          </span>
          <p className="mt-3 text-4xl font-black italic">Pro 한 달 더 드려요</p>
          <p className="mt-2 text-mute">첫 달 결제하면 둘째 달은 0원 · 셋째 달부터 19,800원/월 · 언제든 해지</p>
        </div>
        <div className="grid grid-cols-2 overflow-hidden rounded-xl">
          <div className="bg-white px-5 py-3 text-black">
            <p className="text-xs">이번 달</p>
            <p className="text-3xl font-black italic">19,800원</p>
          </div>
          <div className="bg-brand px-5 py-3 text-white">
            <p className="text-xs">다음 달 · 선물</p>
            <p className="text-3xl font-black italic">0원</p>
          </div>
        </div>
        <span className="absolute -right-3 -top-3 grid size-28 rotate-12 place-items-center rounded-full bg-warning text-center text-sm font-black leading-tight text-black shadow-lg">
          한 달
          <br />
          9,900원꼴
        </span>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {PLANS.map((p) => (
          <div
            key={p.key}
            className={`flex flex-col rounded-[22px] border bg-panel p-6 ${p.featured ? "border-2 border-brand" : "border-line"}`}
          >
            <p className="text-xl font-black italic">
              {p.name} {p.featured && <span className="ml-1 rounded-md bg-brand px-1.5 py-0.5 text-xs not-italic text-white">추천</span>}
            </p>
            <p className="mt-3 text-sm font-bold">{p.tagline}</p>
            <p className={`mt-1 text-3xl font-black italic ${p.featured ? "text-brand" : ""}`}>{p.headline}</p>
            <p className="mt-4 text-2xl font-bold">{won(p.price)}/월</p>
            {p.featured && (
              <>
                <p className="mt-1 font-bold text-warning">둘째 달은 선물로 0원</p>
                <p className="text-mute">첫 두 달 평균 한 달 9,900원꼴</p>
              </>
            )}
            <ul className="mt-4 flex flex-col gap-2.5">
              {p.perks.map((perk, i) => (
                <li key={perk}>
                  <span className="flex items-center gap-2 font-bold">
                    <span className="grid size-5 place-items-center rounded bg-panel-2 text-xs text-mute">
                      <IconPlus />
                    </span>
                    {perk}
                  </span>
                  {i === 0 && p.note && <span className="ml-7 mt-1 block text-sm text-mute">{p.note}</span>}
                </li>
              ))}
            </ul>
            <div className="flex-1" />
            <button
              type="button"
              onClick={() => start(p)}
              className={`mt-6 h-12 rounded-full font-bold ${p.featured ? "bg-brand text-white shadow-hot" : "border border-line"}`}
            >
              {p.cta}
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 rounded-[18px] border border-line bg-panel px-6 py-4">
        <p className="text-xl font-black italic">Free</p>
        <span className="rounded-full bg-panel-2 px-3 py-1 text-sm text-mute">현재 플랜</span>
        <p className="flex-1 text-sm text-mute">약 8편/월 · 50 크레딧 · 자동 제작 · 채널 자동 발행 · ✕ 워터마크 제거</p>
        <p className="text-2xl font-bold">0원/월</p>
      </div>
      <p className="mt-3 flex items-center justify-center gap-2 rounded-[18px] border border-line bg-panel px-6 py-3 font-bold">
        <span className="text-success">
          <IconCheckCircle />
        </span>
        모든 유료 플랜은 결제 후 2주 안에 전액 환불됩니다
        <span className="font-normal text-mute">사유를 묻지 않아요</span>
      </p>
      {jobId && (
        <p className="mt-6 text-sm text-mute">
          <Link href={`/jobs/${jobId}`} className="underline">
            만든 쇼츠로 돌아가기
          </Link>
        </p>
      )}

      {(checkout || paid) && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-[22px] border border-line bg-panel p-6">
            {checkout ? (
              <>
                <p className="text-sm font-bold text-warning">테스트 결제</p>
                <p className="mt-2 text-2xl font-black">{checkout.name} 플랜</p>
                <p className="mt-1 text-mute">{won(checkout.price)}/월 · 실제로 결제되지 않습니다.</p>
                <div className="mt-6 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setCheckout(null)} className="h-12 rounded-full border border-line font-bold">
                    취소
                  </button>
                  <button type="button" onClick={pay} className="h-12 rounded-full bg-brand font-bold text-white">
                    결제하기
                  </button>
                </div>
              </>
            ) : (
              paid && (
                <>
                  <p className="flex items-center gap-2 text-xl font-black text-success">
                    <IconCheckCircle />
                    {paid.name} 결제를 마쳤어요
                  </p>
                  <p className="mt-2 text-mute">테스트 결제라 실제 금액은 나가지 않았습니다. 결제율 지표에 기록했습니다.</p>
                  <button type="button" onClick={() => setPaid(null)} className="mt-6 h-12 w-full rounded-full bg-brand font-bold text-white">
                    확인
                  </button>
                </>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
