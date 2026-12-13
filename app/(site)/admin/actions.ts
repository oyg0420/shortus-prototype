"use server";

import { revalidatePath } from "next/cache";
import { EXPERIMENTS, type ExperimentKey } from "@/feature/jobs/types";
import type { Mode } from "@/feature/experiments/config";
import { setMode } from "@/feature/experiments/repo";

const MODES: Mode[] = ["A", "B", "split"];

export async function changeMode(formData: FormData) {
  const key = String(formData.get("key")) as ExperimentKey;
  const mode = String(formData.get("mode")) as Mode;
  if (!EXPERIMENTS.includes(key) || !MODES.includes(mode)) return;
  await setMode(key, mode);
  revalidatePath("/admin");
}
