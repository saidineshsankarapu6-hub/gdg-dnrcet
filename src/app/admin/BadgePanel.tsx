"use client";

import { useEffect, useMemo, useState } from "react";
import { renderBadge } from "@/components/BadgeCanvas";
import HangingBadge from "@/components/HangingBadge";
import Tilt from "@/components/Tilt";
import { colorMap, type ColorKey } from "@/lib/colors";
import type { Team } from "@/lib/site";
import type { StoredTeamBadge } from "@/lib/team-badges";
import { deleteTeamBadge, saveTeamBadge } from "./badge-actions";
import BadgeBook, { field, fieldLabel, type BadgeStore, type Saved } from "./BadgeBook";
import { fileSlug, useDeviceList } from "./device-store";
import { renderTeamBadge, type TeamBadge } from "./team-badge";

const COLORS: ColorKey[] = ["blue", "red", "yellow", "green"];

// ---------- member badges: the same design as the public Member Badge page ----------
type MemberSaved = Saved & { branch: string; color: ColorKey };
const renderMember = (b: MemberSaved, photo: HTMLCanvasElement | null, scale: number) => renderBadge({ name: b.name, branch: b.branch, color: b.color, photo }, scale);

const FULL = "This device's storage is full. Delete some old badges, or remove the photo.";

/** Member badges stay on this device. */
function useMemberStore(): BadgeStore<MemberSaved> {
  const [list, save] = useDeviceList<MemberSaved>("gdg-admin-member-badges");
  return {
    list,
    note: "Saved on this device only. Photos never leave it.",
    put: async (b, isNew) => (save(isNew ? [b, ...list] : list.map((x) => (x.id === b.id ? b : x))) ? null : FULL),
    drop: async (b) => (save(list.filter((x) => x.id !== b.id)) ? null : FULL),
  };
}

function MemberBadges() {
  return (
    <BadgeBook<MemberSaved>
      store={useMemberStore()}
      noun="member"
      blank={() => ({ name: "", branch: "", color: "blue" })}
      render={renderMember}
      fileName={(b) => `gdg-dnrcet-member-badge-${fileSlug(b.name)}.png`}
      subtitle={(b) => b.branch || "Developer"}
      frame={(preview) => <HangingBadge>{preview}</HangingBadge>}
      fields={(d, set) => (
        <>
          <div>
            <label htmlFor="member-branch" className={fieldLabel}>Branch</label>
            <input id="member-branch" className={field} maxLength={22} placeholder="CSE" value={d.branch} onChange={(e) => set({ branch: e.target.value })} />
          </div>
          <ColorPick value={d.color} onChange={(color) => set({ color })} />
        </>
      )}
    />
  );
}

// ---------- team badges: made only here, on the admin page ----------
type TeamSaved = Saved & { role: string; team: TeamBadge["team"] & { slug: string } };
const renderTeam = (b: TeamSaved, photo: HTMLCanvasElement | null, scale: number) => renderTeamBadge({ name: b.name, role: b.role, team: b.team, photo }, scale);
const snapshot = (t: Team) => ({ slug: t.slug, name: t.name, color: t.color, logo: t.logo });
const PLACEHOLDER = /^to be announced$/i;
const OLD_TEAM_KEY = "gdg-admin-team-badges"; // where team badges were kept before they were saved online
type LocalPhoto = { id: string; photo: string };
let moving = false;

/**
 * Team badges are saved online, so they show on the admin page on any device.
 * A photo uploaded for a badge stays on this device (never sent); a photo taken
 * from the Team section is only linked, since it is already saved there.
 */
function useTeamStore(initial: { badges: StoredTeamBadge[]; version: string }): BadgeStore<TeamSaved> {
  const [saved, setSaved] = useState(initial);
  const [photos, savePhotos] = useDeviceList<LocalPhoto>("gdg-admin-team-badge-photos");

  const list = useMemo(() => {
    const local = new Map(photos.map((p) => [p.id, p.photo]));
    return saved.badges.map((b): TeamSaved => ({ id: b.id, name: b.name, role: b.role, team: b.team as TeamSaved["team"], photo: local.get(b.id) ?? b.photoUrl }));
  }, [saved, photos]);

  // keep (or forget) a badge's own photo on this device
  const keepPhoto = (all: LocalPhoto[], id: string, photo?: string) => {
    const rest = all.filter((p) => p.id !== id);
    return photo?.startsWith("data:") ? [...rest, { id, photo }] : rest;
  };
  const send = (b: TeamSaved, version: string) =>
    saveTeamBadge({ id: b.id, name: b.name, role: b.role, team: b.team, photoUrl: b.photo && !b.photo.startsWith("data:") ? b.photo : undefined }, version);

  // team badges made before they were saved online: move them up once
  useEffect(() => {
    if (moving) return;
    let old: TeamSaved[] = [];
    try { old = JSON.parse(localStorage.getItem(OLD_TEAM_KEY) ?? "[]"); } catch { return; }
    if (!Array.isArray(old) || !old.length) return;
    moving = true;
    (async () => {
      let version = initial.version, all = photos;
      for (const b of [...old].reverse()) {
        const r = await send(b, version).catch(() => null);
        if (!r?.ok) { moving = false; return; } // try again on the next visit
        version = r.version;
        setSaved({ badges: r.badges, version: r.version });
        all = keepPhoto(all, b.id, b.photo);
      }
      savePhotos(all);
      localStorage.removeItem(OLD_TEAM_KEY);
      moving = false;
    })();
    // runs once, when the page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    list,
    note: "Saved for this admin page on every device. Photos you upload stay on this device.",
    put: async (b) => {
      const r = await send(b, saved.version);
      if (!r.ok) return r.error;
      setSaved({ badges: r.badges, version: r.version });
      if (!savePhotos(keepPhoto(photos, b.id, b.photo))) alert("The badge is saved, but this device's storage is full, so its photo was not kept here.");
      return null;
    },
    drop: async (b) => {
      const r = await deleteTeamBadge(b.id, saved.version);
      if (!r.ok) return r.error;
      setSaved({ badges: r.badges, version: r.version });
      savePhotos(keepPhoto(photos, b.id));
      return null;
    },
  };
}

/** A strap in ink with Google stripes and a metal-look clip: the team badge's own look. */
function TeamFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="sway mx-auto w-full max-w-[250px] md:max-w-[380px]">
      <div className="mx-auto h-14 w-10 border-x-[3px] border-ink bg-ink bg-[linear-gradient(90deg,transparent_0_30%,#4285f4_30%_40%,#ea4335_40%_50%,#fbbc04_50%_60%,#34a853_60%_70%,transparent_70%)] md:h-24" />
      <div className="relative z-10 mx-auto -mb-4 h-9 w-20 rounded-xl border-[3px] border-ink bg-[linear-gradient(180deg,#f1f3f4,#bdc1c6)]" />
      <Tilt max={16}>
        <div className="relative overflow-hidden rounded-[8.3%/6.25%] shadow-[0_22px_44px_rgba(32,33,36,0.45)]">
          {children}
          <div className="holo-shine" />
        </div>
      </Tilt>
    </div>
  );
}

function TeamBadges({ teams: initial, saved }: { teams: Team[]; saved: { badges: StoredTeamBadge[]; version: string } }) {
  const store = useTeamStore(saved);
  // follows team changes made in the Team tab, without a refresh
  const [teams, setTeams] = useState(initial);
  useEffect(() => {
    const on = (e: Event) => setTeams((e as CustomEvent<Team[]>).detail);
    addEventListener("gdg:teams", on);
    return () => removeEventListener("gdg:teams", on);
  }, []);

  return (
    <BadgeBook<TeamSaved>
      store={store}
      noun="team"
      blank={() => ({ name: "", role: "", team: teams[0] ? snapshot(teams[0]) : { slug: "gdg", name: "Core Team", color: "blue", logo: "gdg" } })}
      render={renderTeam}
      fileName={(b) => `gdg-dnrcet-team-badge-${fileSlug(b.name)}.png`}
      subtitle={(b) => `${b.role || "Core Member"} · ${b.team.name}`}
      frame={(preview) => <TeamFrame>{preview}</TeamFrame>}
      fields={(d, set) => {
        const team = teams.find((t) => t.slug === d.team.slug);
        const people = (team?.members ?? []).filter((m) => m.name.trim() && !PLACEHOLDER.test(m.name.trim()));
        return (
          <>
            <div>
              <label htmlFor="team-pick" className={fieldLabel}>Team</label>
              <select id="team-pick" className={field} value={d.team.slug} onChange={(e) => { const t = teams.find((x) => x.slug === e.target.value); if (t) set({ team: snapshot(t) }); }}>
                {!team && <option value={d.team.slug}>{d.team.name}</option>}
                {teams.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
              </select>
            </div>
            {people.length > 0 && (
              <div>
                <span className={fieldLabel}>Fill from team</span>
                <div className="flex flex-wrap gap-2">
                  {people.map((m) => (
                    <button key={m.name + m.role} type="button"
                      onClick={() => set({ name: m.name.slice(0, 26), role: m.role.slice(0, 24), ...(m.photo && { photo: m.photo }) })}
                      className={`rounded-full border-2 border-ink px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-2 ${d.name === m.name ? colorMap[d.team.color].bgTint : "bg-white"}`}>
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <label htmlFor="team-role" className={fieldLabel}>Role</label>
              <input id="team-role" className={field} maxLength={24} placeholder="Web Lead" value={d.role} onChange={(e) => set({ role: e.target.value })} />
            </div>
          </>
        );
      }}
    />
  );
}

function ColorPick({ value, onChange }: { value: ColorKey; onChange: (c: ColorKey) => void }) {
  return (
    <div>
      <span className={fieldLabel}>Colour</span>
      <div className="flex gap-3" role="group" aria-label="Badge colour">
        {COLORS.map((c) => (
          <button key={c} type="button" aria-label={c} aria-pressed={value === c} onClick={() => onChange(c)}
            className={`h-11 flex-1 rounded-full border-ink transition-all ${colorMap[c].bg} ${value === c ? "border-[4px]" : "border-2 opacity-60 hover:opacity-100"}`} />
        ))}
      </div>
    </div>
  );
}

const KINDS = [
  { id: "member", label: "Member" },
  { id: "team", label: "Team" },
] as const;

/** The admin's Badge tab: member badges and team badges, each with its own list. */
export default function BadgePanel({ teams, teamBadges }: { teams: Team[]; teamBadges: { badges: StoredTeamBadge[]; version: string } }) {
  const [kind, setKind] = useState<"member" | "team">("member");
  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-ink">Badge</h2>
        <div role="tablist" aria-label="Badge type" className="grid w-full grid-cols-2 gap-1 rounded-full border-[3px] border-ink bg-white p-1 sm:w-72">
          {KINDS.map((k) => (
            <button key={k.id} role="tab" aria-selected={kind === k.id} onClick={() => setKind(k.id)}
              className={`rounded-full py-2 text-sm font-semibold transition-colors ${kind === k.id ? "bg-ink text-white" : "text-ink hover:bg-surface-2"}`}>
              {k.label}
            </button>
          ))}
        </div>
      </div>
      {/* both stay loaded, so a half-made badge survives switching */}
      <div hidden={kind !== "member"}><MemberBadges /></div>
      <div hidden={kind !== "team"}><TeamBadges teams={teams} saved={teamBadges} /></div>
    </section>
  );
}
