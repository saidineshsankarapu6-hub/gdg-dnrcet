"use client";

import { useRef, useState, useTransition } from "react";
import Brand, { brandKeys, type BrandKey } from "@/components/Brand";
import GdgLogo from "@/components/GdgLogo";
import { IconLinkedin, IconMail } from "@/components/Icons";
import { colorMap } from "@/lib/colors";
import { RETRY, shrinkImage } from "@/lib/shrink-image";
import type { Team } from "@/lib/site";
import { deleteTeam, moveTeam, saveTeam, type TeamResult } from "./teams-actions";
import { useEditorScroll } from "./use-editor-scroll";

const COLORS = ["blue", "red", "yellow", "green"] as const;
const LOGOS: (BrandKey | "gdg")[] = ["gdg", ...brandKeys];
const input =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-shadow placeholder:text-muted/70 focus:border-google-blue focus:ring-4 focus:ring-blue-tint";
const label = "mb-1.5 block text-sm font-medium text-ink-soft";
const card = "rounded-[1.75rem] border-[3px] border-ink bg-white shadow-[0_6px_0_var(--color-ink)]";

type Row = { key: number; name: string; role: string; photo?: string; file?: File; preview?: string; linkedin: string; email: string };
type Draft = { slug?: string; name: string; color: Team["color"]; logo: Team["logo"]; rows: Row[] };

function Logo({ logo, className }: { logo: Team["logo"]; className: string }) {
  return logo === "gdg" ? <GdgLogo size={64} className={`h-auto ${className}`} /> : <Brand name={logo} className={className} />;
}

function Avatar({ src, color }: { src?: string; color: Team["color"] }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- admin's own photo
    <img src={src} alt="" className="h-full w-full object-cover" />
  ) : (
    <svg viewBox="0 0 100 100" className={`h-full w-full ${colorMap[color].text}`} fill="currentColor" aria-hidden>
      <circle cx="50" cy="40" r="20" />
      <path d="M12 100c0-22 17-34 38-34s38 12 38 34Z" />
    </svg>
  );
}

export default function TeamsManager(props: { teams: Team[]; version: string; canSave: boolean }) {
  const [saved, setSaved] = useState<{ teams: Team[]; version: string } | null>(null);
  const teams = saved?.teams ?? props.teams;
  const version = saved?.version ?? props.version;
  const [draft, setDraft] = useState<Draft | null>(null);
  const editorRef = useEditorScroll<HTMLFormElement>(draft ? draft.slug || "new" : null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const nextKey = useRef(1);
  const key = () => nextKey.current++;

  function open(t?: Team) {
    setError("");
    setDraft(
      t
        ? { slug: t.slug, name: t.name, color: t.color, logo: t.logo, rows: t.members.map((m) => ({ key: key(), name: m.name, role: m.role, photo: m.photo, linkedin: m.linkedin ?? "", email: m.email ?? "" })) }
        : { name: "", color: "blue", logo: "gdg", rows: [{ key: key(), name: "", role: "Lead", linkedin: "", email: "" }] },
    );
  }
  const setRow = (k: number, change: Partial<Row>) =>
    setDraft((d) => d && { ...d, rows: d.rows.map((r) => (r.key === k ? { ...r, ...change } : r)) });

  async function pickPhoto(k: number, file?: File) {
    if (!file) return;
    try {
      // small square photo: about 30-60 KB
      const small = await shrinkImage(file, { max: 480, square: true, targetBytes: 60_000 });
      setRow(k, { file: small, preview: URL.createObjectURL(small) });
      setError("");
    } catch {
      setError("Could not read that picture. Try a JPG or PNG.");
    }
  }

  function apply(r: TeamResult, after?: () => void) {
    if (r.ok) {
      setSaved({ teams: r.teams, version: r.version });
      dispatchEvent(new CustomEvent("gdg:teams", { detail: r.teams })); // the team badge maker follows
      after?.();
    } else return r.error;
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const fd = new FormData();
    fd.set("slug", draft.slug ?? "");
    fd.set("name", draft.name);
    fd.set("color", draft.color);
    fd.set("logo", draft.logo);
    fd.set("v", version);
    fd.set("members", JSON.stringify(draft.rows.map((r) => ({ name: r.name, role: r.role, photo: r.file ? undefined : r.photo, hasFile: Boolean(r.file), linkedin: r.linkedin, email: r.email }))));
    draft.rows.forEach((r, i) => r.file && fd.set(`photo-${i}`, r.file));
    start(async () => {
      try {
        const msg = apply(await saveTeam(fd), () => setDraft(null));
        if (msg) setError(msg);
      } catch {
        setError(RETRY);
      }
    });
  }

  function act(t: Team, run: () => Promise<TeamResult>) {
    setBusy(t.slug);
    start(async () => {
      try {
        const msg = apply(await run());
        if (msg) alert(msg);
      } catch {
        alert(RETRY);
      }
      setBusy(null);
    });
  }

  // the editor opens where the team is in the list (a new team: at the top)
  const editor = draft && (
    <form onSubmit={submit} ref={editorRef} className={`${card} grid scroll-mt-52 gap-6 p-6 md:scroll-mt-44 md:p-8`}>
      <h3 className="text-xl font-bold text-ink">{draft.slug ? "Edit team" : "New team"}</h3>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="tm-name" className={label}>Team name</label>
          <input id="tm-name" required maxLength={60} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Web Team" className={input} />
        </div>
        <fieldset>
          <legend className={label}>Colour</legend>
          <div className="flex gap-3">
            {COLORS.map((c) => (
              <button key={c} type="button" aria-label={c} aria-pressed={draft.color === c} onClick={() => setDraft({ ...draft, color: c })}
                className={`h-10 w-10 rounded-full border-[3px] ${colorMap[c].bg} ${draft.color === c ? "border-ink ring-2 ring-white" : "border-transparent"}`} />
            ))}
          </div>
        </fieldset>
      </div>

      <fieldset>
        <legend className={label}>Icon</legend>
        <div className="flex flex-wrap gap-2">
          {LOGOS.map((l) => (
            <button key={l} type="button" aria-label={l} aria-pressed={draft.logo === l} onClick={() => setDraft({ ...draft, logo: l })}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 ${draft.logo === l ? `border-ink ${colorMap[draft.color].bgTint}` : "border-line bg-white hover:border-ink"}`}>
              <Logo logo={l} className="w-7" />
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={label}>Members</legend>
        <ul className="grid gap-3">
          {draft.rows.map((r, i) => (
            <li key={r.key} className="grid grid-cols-[4rem_1fr] items-center gap-3 rounded-2xl border border-line p-3 md:flex md:flex-wrap">
              <label className={`relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 border-ink ${colorMap[draft.color].bgTint}`} title="Choose photo">
                <Avatar src={r.preview ?? r.photo} color={draft.color} />
                <input type="file" accept="image/*" className="sr-only" aria-label={`Photo for member ${i + 1}`} onChange={(e) => pickPhoto(r.key, e.target.files?.[0])} />
              </label>
              {/* phone: name and role stacked beside the photo; computer: one line */}
              <div className="grid gap-2 md:flex md:flex-1 md:gap-3">
              <input required maxLength={60} value={r.name} onChange={(e) => setRow(r.key, { name: e.target.value })} placeholder="Name" aria-label={`Name of member ${i + 1}`} className={`${input} md:flex-1`} />
              <input maxLength={60} value={r.role} onChange={(e) => setRow(r.key, { role: e.target.value })} placeholder="Role" aria-label={`Role of member ${i + 1}`} className={`${input} md:flex-1`} />
              </div>
              {/* optional contacts: phone under the name, computer on a second line */}
              <div className="col-span-2 grid gap-2 md:order-last md:grid-cols-2 md:basis-full md:gap-3 md:pl-[4.75rem]">
                <div className="relative">
                  <IconLinkedin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0a66c2]" aria-hidden />
                  <input type="text" inputMode="url" maxLength={200} autoComplete="off" value={r.linkedin} onChange={(e) => setRow(r.key, { linkedin: e.target.value })}
                    placeholder="LinkedIn link (optional)" aria-label={`LinkedIn of member ${i + 1}`} className={`${input} pl-10`} />
                </div>
                <div className="relative">
                  <IconMail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-google-red" aria-hidden />
                  <input type="email" maxLength={100} autoComplete="off" value={r.email} onChange={(e) => setRow(r.key, { email: e.target.value })}
                    placeholder="Email (optional)" aria-label={`Email of member ${i + 1}`} className={`${input} pl-10`} />
                </div>
              </div>
              <div className="col-span-2 flex justify-end gap-1 md:col-auto">
                {(r.photo || r.file) && (
                  <button type="button" onClick={() => setRow(r.key, { photo: undefined, file: undefined, preview: undefined })} className="rounded-full px-3 py-2 text-xs font-semibold text-muted hover:bg-surface-2">
                    No photo
                  </button>
                )}
                <button type="button" aria-label={`Remove member ${i + 1}`} onClick={() => setDraft({ ...draft, rows: draft.rows.filter((x) => x.key !== r.key) })}
                  className="rounded-full px-3 py-2 text-sm font-semibold text-google-red hover:bg-red-tint">
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setDraft({ ...draft, rows: [...draft.rows, { key: key(), name: "", role: "Member", linkedin: "", email: "" }] })}
          className="mt-3 rounded-full border-2 border-dashed border-ink px-5 py-2.5 text-sm font-semibold text-ink hover:bg-blue-tint">
          + Add member
        </button>
      </fieldset>

      {error && <p role="alert" className="rounded-xl bg-red-tint px-4 py-3 text-sm font-medium text-google-red">{error}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="btn-pop rounded-full bg-google-blue-dark px-8 py-3.5 font-semibold text-white disabled:opacity-70">
          {pending ? "Saving…" : "Save team"}
        </button>
        <button type="button" onClick={() => setDraft(null)} className="rounded-full px-6 py-3.5 font-semibold text-ink hover:bg-surface-2">Cancel</button>
      </div>
    </form>
  );

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-ink">Team</h2>
        {!draft && (
          <button onClick={() => open()} className="btn-pop rounded-full bg-google-blue-dark px-6 py-3 text-sm font-semibold text-white">
            + Add team
          </button>
        )}
      </div>
      {!props.canSave && (
        <p className="mt-5 rounded-2xl bg-yellow-tint px-5 py-4 text-sm font-medium text-ink">
          Saving is not switched on yet. Connect a Blob store to this project in Vercel, then redeploy.
        </p>
      )}

      {draft && !draft.slug && <div className="mt-6">{editor}</div>}

      <ul className="mt-8 grid gap-4">
        {teams.map((t, i) => draft?.slug === t.slug ? <li key={t.slug}>{editor}</li> : (
          <li key={t.slug} className={`${card} flex flex-wrap items-center gap-4 p-4 md:flex-nowrap`}>
            <div className={`flex h-16 w-20 shrink-0 items-center justify-center rounded-xl ${colorMap[t.color].bgTint}`}>
              <Logo logo={t.logo} className="w-9" />
            </div>
            <div className="min-w-[10rem] flex-1">
              <p className="truncate font-display text-lg font-bold text-ink">{t.name}</p>
              <p className="text-sm text-muted">{t.members.length} {t.members.length === 1 ? "member" : "members"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button aria-label={`Move ${t.name} up`} disabled={i === 0 || busy !== null} onClick={() => act(t, () => moveTeam(t.slug, -1, version))}
                className="h-10 w-10 rounded-full border-2 border-ink bg-white font-bold text-ink hover:bg-blue-tint disabled:opacity-30">↑</button>
              <button aria-label={`Move ${t.name} down`} disabled={i === teams.length - 1 || busy !== null} onClick={() => act(t, () => moveTeam(t.slug, 1, version))}
                className="h-10 w-10 rounded-full border-2 border-ink bg-white font-bold text-ink hover:bg-blue-tint disabled:opacity-30">↓</button>
              <button onClick={() => open(t)} className="rounded-full border-2 border-ink bg-white px-5 py-2 text-sm font-semibold text-ink hover:bg-blue-tint">Edit</button>
              <button disabled={busy === t.slug}
                onClick={() => confirm(`Delete "${t.name}" and its members? This cannot be undone.`) && act(t, () => deleteTeam(t.slug, version))}
                className="rounded-full border-2 border-google-red bg-white px-5 py-2 text-sm font-semibold text-google-red hover:bg-red-tint disabled:opacity-60">
                {busy === t.slug ? "Working…" : "Delete"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {!teams.length && !draft && <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-muted">No teams yet. Add the first one.</p>}
    </section>
  );
}
