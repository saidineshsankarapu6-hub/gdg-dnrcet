import { readVersioned } from "./store";

// Team badge details, saved from the admin page (photos are not stored here).
export const TEAM_BADGES_FILE = "team-badges.json";

export type StoredTeamBadge = {
  id: string;
  name: string;
  role: string;
  team: { slug: string; name: string; color: "blue" | "red" | "yellow" | "green"; logo: string };
  /** the address of a team member's photo already saved by the Team section */
  photoUrl?: string;
};

/** The saved team badges with their version, read fresh for the admin page. */
export async function readTeamBadgesVersioned() {
  const v = await readVersioned<StoredTeamBadge[]>(TEAM_BADGES_FILE);
  return { badges: v.data ?? [], version: v.version };
}
