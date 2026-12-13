import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

// 요청한 IP의 해시. IP 원문은 저장하지 않는다
export async function ipHash(): Promise<string | null> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip");
  if (!ip) return null;
  return createHash("sha256").update(`shortus-prototype:${ip}`).digest("hex").slice(0, 32);
}
