"use server";

import { revalidatePath } from "next/cache";
import { EXPERIMENTS, type ExperimentKey } from "@/feature/jobs/types";
import { setExample } from "@/feature/jobs/repo";
import type { Mode } from "@/feature/experiments/config";
import { setMode } from "@/feature/experiments/repo";
import { isAdmin } from "@/feature/experiments/admin";

const MODES: Mode[] = ["A", "B", "split"];

// 서버 액션은 화면 밖에서도 부를 수 있으므로 여기서 다시 관리자인지 본다
export async function changeMode(formData: FormData) {
  if (!(await isAdmin())) return;
  const key = String(formData.get("key")) as ExperimentKey;
  const mode = String(formData.get("mode")) as Mode;
  if (!EXPERIMENTS.includes(key) || !MODES.includes(mode)) return;
  await setMode(key, mode);
  revalidatePath("/admin");
}

export async function toggleExample(formData: FormData) {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id"));
  const on = formData.get("on") === "1";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await setExample(id, on);
  revalidatePath("/admin");
  revalidatePath("/");
}
