"use client";

import { useEffect, useState } from "react";
import { renderBadge } from "@/components/BadgeCanvas";
import HangingBadge from "@/components/HangingBadge";
import Tilt from "@/components/Tilt";
import { colorMap, type ColorKey } from "@/lib/colors";
import type { Team } from "@/lib/site";
import BadgeBook, { field, fieldLabel, type Saved } from "./BadgeBook";
import { fileSlug } from "./device-store";
import { renderTeamBadge, type TeamBadge } from "./team-badge";

const COLORS: ColorKey[] = ["blue", "red", "yellow", "green"];

// ---------- member badges: the same design as the public Member Badge page ----------
type MemberSaved = Saved & { branch: string; color: ColorKey };
const renderMember = (b: MemberSaved, photo: HTMLCanvasElement | null, scale: number) => renderBadge({ name: b.name, branch: b.branch, color: b.color, photo }, scale);

function MemberBadges() {
  return (
    <BadgeBook<MemberSaved>
      storeKey="gdg-admin-member-badges"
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

function TeamBadges({ teams: initial }: { teams: Team[] }) {
  // follows team changes made in the Team tab, without a refresh
  const [teams, setTeams] = useState(initial);
  useEffect(() => {
    const on = (e: Event) => setTeams((e as CustomEvent<Team[]>).detail);
    addEventListener("gdg:teams", on);
    return () => removeEventListener("gdg:teams", on);
  }, []);

  return (
    <BadgeBook<TeamSaved>
      storeKey="gdg-admin-team-badges"
      noun="team"
      blank={() => ({ name: "", role: "", team: teams[0] ? snapshot(teams[0]) : { slug: "gdg", name: "Core Team", color: "blue", logo: "gdg" } })}
      render={renderTeam}
      fileName={(b) => `gdg-dnrcet-team-badge-${fileSlug(b.name)}.png`}
      subtitle={(b) => `${b.role || "Core Member"} · ${b.team.name}`}
      frame={(preview) => <TeamFrame>{preview}</TeamFrame>}
      fields={(d, set, setPhotoFrom) => {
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
                      onClick={() => { set({ name: m.name.slice(0, 26), role: m.role.slice(0, 24) }); if (m.photo) setPhotoFrom(m.photo); }}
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
export default function BadgePanel({ teams }: { teams: Team[] }) {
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
      <div hidden={kind !== "team"}><TeamBadges teams={teams} /></div>
    </section>
  );
}
