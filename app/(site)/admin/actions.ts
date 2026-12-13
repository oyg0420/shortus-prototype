"use server";

import { revalidatePath } from "next/cache";
import { EXPERIMENTS, type ExperimentKey } from "@/feature/jobs/types";
import { setExample } from "@/feature/jobs/repo";
import type { Mode } from "@/feature/experiments/config";
import { setMode } from "@/feature/experiments/repo";

const MODES: Mode[] = ["A", "B", "split"];

// 검토자가 직접 바꿔 볼 수 있도록 누구나 바꿀 수 있다
export async function changeMode(formData: FormData) {
  const key = String(formData.get("key")) as ExperimentKey;
  const mode = String(formData.get("mode")) as Mode;
  if (!EXPERIMENTS.includes(key) || !MODES.includes(mode)) return;
  await setMode(key, mode);
  revalidatePath("/admin");
}

export async function toggleExample(formData: FormData) {
  const id = String(formData.get("id"));
  const on = formData.get("on") === "1";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await setExample(id, on);
  revalidatePath("/admin");
  revalidatePath("/");
}
