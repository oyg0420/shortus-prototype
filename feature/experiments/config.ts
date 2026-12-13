import type { ExperimentKey } from "@/feature/jobs/types";

export type Mode = "A" | "B" | "split";

// 실험마다 무엇을 비교하고, 어떤 행동을 핵심 지표로 보는지. 보고서의 검증 방법과 같다
export const EXPERIMENT_INFO: Record<
  ExperimentKey,
  { hypothesis: string; title: string; a: string; b: string; metric: string; metricEvent: string }
> = {
  watermark: {
    hypothesis: "1-1",
    title: "워터마크 크기",
    a: "기존: 오른쪽 위 작게",
    b: "신규: 아래 가운데 크게",
    metric: "[워터마크 없이 저장] 클릭률",
    metricEvent: "watermark_free_click",
  },
  hook: {
    hypothesis: "1-2",
    title: "바이럴 문구",
    a: "설명형 제목",
    b: "MZ 후킹 제목",
    metric: "[PC에 저장] 클릭률",
    metricEvent: "download_click",
  },
  visual: {
    hypothesis: "1-3",
    title: "화면 분석 제목",
    a: "음성 대본만 보고 제목",
    b: "화면까지 보고 제목",
    metric: "[PC에 저장] 클릭률",
    metricEvent: "download_click",
  },
  eta: {
    hypothesis: "2-2",
    title: "예상 소요 시간 안내",
    a: "안내 없음(지금 쇼더스)",
    b: "예상 시간과 경과 시간 안내",
    metric: "결과 화면 확인율",
    metricEvent: "result_view",
  },
};

// 사용자 행동 이름. 화면이 보내고 /admin이 센다
export const EVENT_NAMES = [
  "result_view",
  "download_click",
  "channel_upload_click",
  "watermark_free_click",
  "pricing_view",
  "checkout_click",
  "checkout_complete",
  "rating",
] as const;
export type EventName = (typeof EVENT_NAMES)[number];
