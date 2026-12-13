import type { EventName } from "./config";

// 화면에서 행동을 기록한다. 실패해도 사용자 흐름은 막지 않는다
export function track(name: EventName, jobId: string | null, value?: number) {
  fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, jobId, value }),
    keepalive: true,
  }).catch(() => {});
}
