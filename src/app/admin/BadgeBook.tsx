"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { RETRY } from "@/lib/shrink-image";
import { download, photoToText, textToPhoto } from "./device-store";
import { useEditorScroll } from "./use-editor-scroll";

const card = "rounded-[1.75rem] border-[3px] border-ink bg-white shadow-[0_6px_0_var(--color-ink)]";
export const field = "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-shadow placeholder:text-muted/70 focus:border-google-blue focus:ring-4 focus:ring-blue-tint";
export const fieldLabel = "mb-1.5 block text-sm font-medium text-ink-soft";

export type Saved = { id: string; name: string; photo?: string };
/** Where a book keeps its badges. `put` and `drop` give an error message, or null when done. */
export type BadgeStore<T> = {
  list: T[];
  put: (badge: T, isNew: boolean) => Promise<string | null>;
  drop: (badge: T) => Promise<string | null>;
  /** a line under the heading saying where badges are kept */
  note: string;
};
type Render<T> = (badge: T, photo: HTMLCanvasElement | null, scale: number) => Promise<Blob>;

/** The badge picture: drawn in the browser like the downloaded one, redrawn once typing pauses. */
function Picture<T extends Saved>({ badge, render, scale, alt, className = "" }: { badge: T; render: Render<T>; scale: number; alt: string; className?: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let live = true;
    const wait = setTimeout(async () => {
      try {
        const blob = await render(badge, await textToPhoto(badge.photo), scale);
        if (live) setSrc(URL.createObjectURL(blob));
      } catch {
        // keep the last picture
      }
    }, 80);
    return () => { live = false; clearTimeout(wait); };
  }, [badge, render, scale]);
  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);
  return (
    <div className={`aspect-[3/4] w-full overflow-hidden rounded-[8.3%/6.25%] ${src ? "" : "bg-surface-2"} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- made in the browser */}
      {src && <img src={src} alt={alt} className="block h-full w-full" />}
    </div>
  );
}

/** A book of badges: add, edit, delete and download. Where they are kept is up to `store`. */
export default function BadgeBook<T extends Saved>(props: {
  store: BadgeStore<T>;
  noun: string; // "member" or "team"
  blank: () => Omit<T, "id">;
  render: Render<T>;
  fileName: (b: T) => string;
  subtitle: (b: T) => string;
  /** the fields between Name and Photo; `set` changes the draft */
  fields: (draft: T, set: (p: Partial<T>) => void, setPhotoFrom: (url: string) => void) => ReactNode;
  /** wraps the big preview (strap, clip, shine) */
  frame: (preview: ReactNode) => ReactNode;
}) {
  const { store, noun, render } = props;
  const { list } = store;
  const [draft, setDraft] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const set = (p: Partial<T>) => setDraft((d) => (d ? { ...d, ...p } : d));
  const isNew = draft ? !list.some((b) => b.id === draft.id) : false;
  const editorRef = useEditorScroll<HTMLDivElement>(draft ? (isNew ? "new" : draft.id) : null);

  function open(b?: T) {
    setDraft(b ? { ...b } : ({ ...props.blank(), id: crypto.randomUUID().slice(0, 12) } as T));
    setError("");
  }

  function setPhotoFrom(source: File | string) {
    start(async () => {
      try {
        set({ photo: await photoToText(source) } as Partial<T>);
        setError("");
      } catch {
        setError("That photo didn't open. Try a JPG or PNG.");
      }
    });
  }

  function keep() {
    if (!draft) return;
    if (!draft.name.trim()) return setError("Please add a name.");
    start(async () => {
      try {
        const err = await store.put(draft, isNew);
        if (err) setError(err);
        else setDraft(null);
      } catch {
        setError(RETRY);
      }
    });
  }

  function remove(b: T) {
    if (!confirm(`Delete the badge for "${b.name}"? This cannot be undone.`)) return;
    setBusyId(b.id);
    start(async () => {
      try {
        const err = await store.drop(b);
        if (err) alert(err);
        else if (draft?.id === b.id) setDraft(null);
      } catch {
        alert(RETRY);
      }
      setBusyId(null);
    });
  }

  function get(b: T) {
    start(async () => {
      try {
        download(await render(b, await textToPhoto(b.photo), 1), props.fileName(b));
      } catch {
        alert("Couldn't make the picture. Please try again.");
      }
    });
  }


  // the editor opens where the item is in the list (a new one: at the top)
  const editor = draft && (
    <div ref={editorRef} className={`${card} scroll-mt-52 md:scroll-mt-44 grid items-center gap-8 p-6 md:p-8 lg:grid-cols-2 lg:gap-12`}>
      {props.frame(<Picture badge={draft} render={render} scale={0.6} alt={`${noun} badge preview`} />)}
      <div className="mx-auto w-full max-w-md space-y-5">
        <h4 className="text-xl font-bold text-ink">{isNew ? "New badge" : "Edit badge"}</h4>
        <div>
          <label htmlFor={`${noun}-name`} className={fieldLabel}>Name</label>
          <input id={`${noun}-name`} className={field} maxLength={26} placeholder="Full name" value={draft.name} onChange={(e) => set({ name: e.target.value } as Partial<T>)} />
        </div>
        {props.fields(draft, set, setPhotoFrom)}
        <div className="flex flex-wrap items-center gap-3">
          <label className="btn-pop cursor-pointer rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink focus-within:ring-4 focus-within:ring-blue-tint">
            {draft.photo ? "Change photo" : "Add photo"}
            <input type="file" accept="image/*" aria-label={`Photo for the ${noun} badge`} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPhotoFrom(f); e.target.value = ""; }} />
          </label>
          {draft.photo && (
            <button type="button" onClick={() => set({ photo: undefined } as Partial<T>)} className="text-sm font-semibold text-google-red hover:underline">Remove photo</button>
          )}
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-tint px-4 py-3 text-sm font-medium text-google-red">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <button onClick={keep} disabled={busy} className="btn-pop rounded-full bg-google-blue-dark px-7 py-3 font-semibold text-white disabled:opacity-70">{busy ? "Saving…" : "Save badge"}</button>
          <button onClick={() => get(draft)} disabled={busy} className="btn-pop rounded-full bg-white px-6 py-3 font-semibold text-ink disabled:opacity-70">Download</button>
          <button onClick={() => setDraft(null)} className="rounded-full px-5 py-3 font-semibold text-ink hover:bg-surface-2">Cancel</button>
        </div>
      </div>
    </div>
  );
  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold capitalize text-ink">{noun} badges</h3>
          <p className="mt-1 text-sm text-muted">{store.note}</p>
        </div>
        {!draft && (
          <button onClick={() => open()} className="btn-pop rounded-full bg-google-blue-dark px-6 py-3 text-sm font-semibold text-white">
            + Add badge
          </button>
        )}
      </div>

      {draft && isNew && <div className="mt-6">{editor}</div>}

      {list.length > 0 ? (
        <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((b) => draft?.id === b.id ? <li key={b.id} className="col-span-2 md:col-span-3 lg:col-span-4">{editor}</li> : (
            <li key={b.id} className={`${card} flex flex-col p-3 md:p-4`}>
              <Picture badge={b} render={render} scale={0.3} alt={`${noun} badge for ${b.name}`} className="shadow-[0_8px_18px_rgba(32,33,36,0.22)]" />
              <p className="mt-3 truncate font-display font-bold text-ink">{b.name}</p>
              <p className="truncate text-xs text-muted">{props.subtitle(b)}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button onClick={() => open(b)} className="rounded-full border-2 border-ink bg-white py-1.5 text-xs font-semibold text-ink hover:bg-blue-tint md:text-sm">Edit</button>
                <button onClick={() => remove(b)} disabled={busyId === b.id} className="rounded-full border-2 border-google-red bg-white py-1.5 text-xs font-semibold text-google-red hover:bg-red-tint disabled:opacity-60 md:text-sm">{busyId === b.id ? "Deleting…" : "Delete"}</button>
                <button onClick={() => get(b)} disabled={busy} className="col-span-2 rounded-full bg-ink py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 md:text-sm">Download</button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        !draft && <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-muted">No {noun} badges yet. Add the first one.</p>
      )}
    </div>
  );
}
