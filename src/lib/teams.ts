import { cacheLife, cacheTag } from "next/cache";
import { teams as starterTeams, type Team } from "./site";
import { readJson, readVersioned } from "./store";

export const TEAMS_TAG = "teams";
export const TEAMS_FILE = "teams.json";

/** All teams, as the admin last saved them (or the starter list before the first save). */
export async function getTeams(): Promise<Team[]> {
  "use cache";
  cacheTag(TEAMS_TAG); // the admin's save refreshes this straight away
  cacheLife("days"); // only a fallback
  return readTeams();
}

/** The saved teams, read fresh (for the admin page and saves). */
export async function readTeams(): Promise<Team[]> {
  return (await readJson<Team[]>(TEAMS_FILE)) ?? starterTeams;
}

/** The saved teams with their version, for the admin page. */
export async function readTeamsVersioned() {
  const v = await readVersioned<Team[]>(TEAMS_FILE);
  return { teams: v.data ?? starterTeams, version: v.version };
}

/** One team and the team after it, for /teams/<slug> (keyed by slug, so new teams show at once). */
export async function getTeamPage(slug: string) {
  "use cache";
  cacheTag(TEAMS_TAG);
  cacheLife("days");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 45) return null;
  const teams = await readTeams(); // read fresh: the shared list may still be refreshing after a save
  const i = teams.findIndex((t) => t.slug === slug);
  return i < 0 ? null : { team: teams[i], next: teams[(i + 1) % teams.length] };
}
