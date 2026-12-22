"use server";

// Team badges are saved in the site's storage (Vercel Blob) so they show on the
// admin page on any device. Only their details are stored: a photo the admin
// uploads for a badge stays on their device and is never sent here. A badge may
// point to a team member's photo that the Team section already stores.

import { getAdmin } from "@/lib/admin";
import { brandKeys } from "@/components/Brand";
import { canSave, readVersioned, writeJson } from "@/lib/store";
import { TEAM_BADGES_FILE, type StoredTeamBadge } from "@/lib/team-badges";

export type TeamBadgeResult = { ok: true; badges: StoredTeamBadge[]; version: string } | { ok?: false; error: string };

const COLORS = ["blue", "red", "yellow", "green"] as const;
const MAX_BADGES = 300;
const NOT_CONNECTED = "Saving is not switched on yet: connect a Blob store in Vercel (see setup steps).";
// only photos the Team section saved (Blob on the live site, /uploads on this computer)
const TEAM_PHOTO = /^(https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/team\/[a-f0-9]{16}\.(webp|jpg|png)|\/uploads\/team-[a-f0-9]{16}\.(webp|jpg|png))$/;
const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

function clean(input: unknown): StoredTeamBadge | string {
  const b = (input ?? {}) as Record<string, unknown>;
  const t = (b.team ?? {}) as Record<string, unknown>;
  const id = str(b.id, 40);
  const name = str(b.name, 26);
  const slug = str(t.slug, 45);
  const logo = str(t.logo, 20);
  const color = COLORS.find((c) => c === t.color);
  if (!/^[a-zA-Z0-9-]{6,40}$/.test(id)) return "Something went wrong. Please refresh the page.";
  if (!name) return "Please add a name.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || !color || !(logo === "gdg" || (brandKeys as string[]).includes(logo))) return "Please pick a team.";
  const photoUrl = str(b.photoUrl, 300);
  return {
    id,
    name,
    role: str(b.role, 24),
    team: { slug, name: str(t.name, 60) || "Core Team", color, logo },
    ...(photoUrl && TEAM_PHOTO.test(photoUrl) && { photoUrl }),
  };
}

async function start(atLeast: unknown) {
  if (!(await getAdmin())) return { error: "Please sign in again." };
  if (!canSave()) return { error: NOT_CONNECTED };
  try {
    const before = await readVersioned<StoredTeamBadge[]>(TEAM_BADGES_FILE, str(atLeast, 100));
    return { before, list: before.data ?? [] };
  } catch {
    return { error: "Could not read the saved badges. Please try again." };
  }
}

/** Adds a team badge, or updates it when one with the same id exists. */
export async function saveTeamBadge(input: unknown, atLeast: string): Promise<TeamBadgeResult> {
  const badge = clean(input);
  if (typeof badge === "string") return { error: badge };
  const s = await start(atLeast);
  if ("error" in s) return { error: s.error! };
  const exists = s.list.some((b) => b.id === badge.id);
  if (!exists && s.list.length >= MAX_BADGES) return { error: `You have ${MAX_BADGES} team badges. Delete an old one first.` };
  const next = exists ? s.list.map((b) => (b.id === badge.id ? badge : b)) : [badge, ...s.list];
  try {
    return { ok: true, badges: next, version: await writeJson(TEAM_BADGES_FILE, next, s.before) };
  } catch {
    return { error: "Could not save. Please try again." };
  }
}

export async function deleteTeamBadge(id: string, atLeast: string): Promise<TeamBadgeResult> {
  const s = await start(atLeast);
  if ("error" in s) return { error: s.error! };
  const next = s.list.filter((b) => b.id !== id);
  if (next.length === s.list.length) return { ok: true, badges: next, version: s.before.version };
  try {
    return { ok: true, badges: next, version: await writeJson(TEAM_BADGES_FILE, next, s.before) };
  } catch {
    return { error: "Could not delete. Please try again." };
  }
}
