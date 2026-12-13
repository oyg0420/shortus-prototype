"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/auth";

export async function signOut() {
  await (await createAuthClient()).auth.signOut();
  redirect("/");
}
