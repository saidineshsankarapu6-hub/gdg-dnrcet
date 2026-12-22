"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkLogin, endSession, getAdmin, startSession } from "@/lib/admin";

// Slow down guessing: after 5 wrong tries from one address, wait 15 minutes.
// (Kept in memory, so it resets when the server restarts. The password itself is the real lock.)
const tries = new Map<string, { n: number; until: number }>();
const LIMIT = 5;
const LOCK_MS = 15 * 60_000;

export type LoginState = { error?: string } | undefined;

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const t = tries.get(ip);
  if (t && t.n >= LIMIT && t.until > Date.now()) {
    return { error: "Too many tries. Please wait 15 minutes." };
  }

  const username = String(form.get("username") ?? "").trim().slice(0, 100);
  const password = String(form.get("password") ?? "").slice(0, 200);

  if (!(await checkLogin(username, password))) {
    const n = t && t.until > Date.now() ? t.n + 1 : 1;
    tries.set(ip, { n, until: Date.now() + LOCK_MS });
    await new Promise((r) => setTimeout(r, 800));
    return { error: "Wrong username or password." };
  }

  tries.delete(ip);
  await startSession();
  redirect("/admin");
}

export async function logout() {
  // only a signed-in admin has a session to end; for anyone else this does nothing
  if (await getAdmin()) await endSession();
  redirect("/admin/login");
}
