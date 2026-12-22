"use server";

import { updateTag } from "next/cache";
import { brandKeys, type BrandKey } from "@/components/Brand";
import { getAdmin } from "@/lib/admin";
import { teams as starterTeams, type Member, type Team } from "@/lib/site";
import { cleanEmail, cleanLinkedin } from "@/lib/contact";
import { canSave, deleteImages, readVersioned, saveImage, sweepImages, writeJson, type Versioned } from "@/lib/store";
import { TEAMS_FILE, TEAMS_TAG } from "@/lib/teams";

/** ok results carry the saved list and its version, so the admin page updates at once. */
export type TeamResult = { ok: true; teams: Team[]; version: string } | { ok?: false; error: string };

const COLORS = ["blue", "red", "yellow", "green"] as const;
const NOT_CONNECTED = "Saving is not switched on yet: connect a Blob store in Vercel (see setup steps).";
const MAX_MEMBERS = 40;

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const photosOf = (list: Team[]) => list.flatMap((t) => t.members.map((m) => m.photo));

async function start(atLeast: unknown): Promise<{ before: Versioned<Team[]>; list: Team[] } | { error: string }> {
  if (!(await getAdmin())) return { error: "Please sign in again." };
  if (!canSave()) return { error: NOT_CONNECTED };
  try {
    const before = await readVersioned<Team[]>(TEAMS_FILE, text(atLeast, 100));
    return { before, list: before.data ?? starterTeams };
  } catch {
    return { error: "Could not read the saved teams. Please try again." };
  }
}

async function save(next: Team[], before: Versioned<Team[]>, freed: (string | undefined)[]): Promise<TeamResult> {
  let version;
  try {
    version = await writeJson(TEAMS_FILE, next, before);
  } catch {
    return { error: "Could not save. Please try again." };
  }
  const stillUsed = new Set(photosOf(next));
  await deleteImages(freed.filter((u) => u && !stillUsed.has(u))); // free photos no longer shown
  updateTag(TEAMS_TAG);
  return { ok: true, teams: next, version };
}

function slugFor(name: string, taken: Set<string>) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "team";
  let slug = base;
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
  return slug;
}

export async function saveTeam(form: FormData): Promise<TeamResult> {
  const name = text(form.get("name"), 60);
  const color = COLORS.find((c) => c === form.get("color")) ?? "blue";
  const logoIn = String(form.get("logo"));
  const logo: BrandKey | "gdg" = brandKeys.find((k) => k === logoIn) ?? "gdg";
  if (!name) return { error: "Please add a team name." };

  let rows: { name?: string; role?: string; photo?: string; hasFile?: boolean; linkedin?: string; email?: string }[];
  try {
    rows = JSON.parse(String(form.get("members") ?? "[]"));
    if (!Array.isArray(rows)) throw new Error();
  } catch {
    return { error: "Something went wrong with the members. Please try again." };
  }
  if (rows.length > MAX_MEMBERS) return { error: `A team can have up to ${MAX_MEMBERS} members.` };
  const contacts: { linkedin: string; email: string }[] = [];
  for (const [i, r] of rows.entries()) {
    if (!text(r.name, 60)) return { error: `Please add a name for member ${i + 1}.` };
    const linkedin = cleanLinkedin(r.linkedin);
    if (linkedin === null) return { error: `The LinkedIn link of member ${i + 1} should look like linkedin.com/in/name.` };
    const email = cleanEmail(r.email);
    if (email === null) return { error: `The email of member ${i + 1} does not look right.` };
    contacts.push({ linkedin, email });
  }

  const s = await start(form.get("v"));
  if ("error" in s) return s;
  const { before, list } = s;
  const slugIn = text(form.get("slug"), 60);
  const old = slugIn ? list.find((t) => t.slug === slugIn) : undefined;
  if (slugIn && !old) return { error: "This team was already deleted." };
  const oldPhotos = new Set(old?.members.map((m) => m.photo).filter(Boolean));

  const members: Member[] = [];
  const uploaded: string[] = [];
  try {
    for (const [i, r] of rows.entries()) {
      const file = form.get(`photo-${i}`);
      let photo: string | undefined;
      if (r.hasFile && file instanceof File && file.size > 0) uploaded.push((photo = await saveImage(file, "team")));
      else if (r.photo && oldPhotos.has(r.photo)) photo = r.photo; // only this team's own photos can be kept
      const { linkedin, email } = contacts[i];
      members.push({ name: text(r.name, 60), role: text(r.role, 60), ...(photo && { photo }), ...(linkedin && { linkedin }), ...(email && { email }) });
    }
  } catch (e) {
    await deleteImages(uploaded); // drop photos uploaded for this failed save
    return { error: e instanceof Error ? e.message : "Could not save a photo." };
  }

  const team: Team = { slug: old?.slug ?? slugFor(name, new Set(list.map((t) => t.slug))), name, color, logo, members };
  const next = old ? list.map((t) => (t.slug === old.slug ? team : t)) : [...list, team];
  const r = await save(next, before, [...oldPhotos]);
  if (!r.ok) await deleteImages(uploaded);
  return r;
}

export async function deleteTeam(slug: string, atLeast: string): Promise<TeamResult> {
  const s = await start(atLeast);
  if ("error" in s) return s;
  const { before, list } = s;
  const gone = list.find((t) => t.slug === slug);
  if (!gone) return { ok: true, teams: list, version: before.version };
  const next = list.filter((t) => t.slug !== slug);
  const r = await save(next, before, photosOf([gone])); // its members' photos are deleted too
  // also clear any photo left over from an earlier failed save
  if (r.ok) await sweepImages("team", photosOf(next));
  return r;
}

/** Moves a team one place earlier (-1) or later (1) on the Team page. */
export async function moveTeam(slug: string, by: -1 | 1, atLeast: string): Promise<TeamResult> {
  const s = await start(atLeast);
  if ("error" in s) return s;
  const { before, list } = s;
  const i = list.findIndex((t) => t.slug === slug);
  const j = i + (by === -1 ? -1 : 1);
  if (i < 0 || j < 0 || j >= list.length) return { ok: true, teams: list, version: before.version };
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return save(next, before, []);
}
