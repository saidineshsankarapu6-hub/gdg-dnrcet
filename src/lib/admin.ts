// Admin sign-in for one account only. There is no sign-up.
//
// The account lives in three server settings (never in the code):
//   ADMIN_USERNAME       the admin's username
//   ADMIN_PASSWORD_HASH  "salt:hash" made by `node scripts/admin-password.mjs`
//   SESSION_SECRET       a long random string that signs the login cookie
// If any of them is missing, nobody can sign in.

import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

const COOKIE = "gdg_admin";
const HOURS = 8;

function settings() {
  const username = process.env.ADMIN_USERNAME;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  const secret = process.env.SESSION_SECRET;
  if (!username || !hash?.includes(":") || !secret || secret.length < 32) return null;
  return { username, hash, secret };
}

function same(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** True only for the one admin username and password. */
export async function checkLogin(username: string, password: string) {
  const s = settings();
  const [saltHex, hashHex] = (s?.hash ?? `${"0".repeat(32)}:${"0".repeat(128)}`).split(":");
  // always do the slow hash, so a wrong username takes as long as a wrong password
  const got = await scryptAsync(password, Buffer.from(saltHex, "hex"), 64);
  const passOk = same(got, Buffer.from(hashHex, "hex"));
  const userOk = same(Buffer.from(username), Buffer.from(s?.username ?? randomBytes(16).toString("hex")));
  return Boolean(s) && passOk && userOk;
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function startSession() {
  const s = settings();
  if (!s) return;
  const payload = Buffer.from(JSON.stringify({ u: s.username, exp: Date.now() + HOURS * 3600_000 })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload, s.secret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The admin's username if signed in, otherwise null. */
export async function getAdmin(): Promise<string | null> {
  const s = settings();
  const value = (await cookies()).get(COOKIE)?.value;
  if (!s || !value) return null;
  const [payload, mac] = value.split(".");
  if (!payload || !mac || !same(Buffer.from(mac), Buffer.from(sign(payload, s.secret)))) return null;
  await io(); // the expiry check reads the clock, so it must run per request
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.u === s.username && data.exp > Date.now() ? s.username : null;
  } catch {
    return null;
  }
}

/** Use at the top of anything admin-only: sends everyone else to the login page. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
