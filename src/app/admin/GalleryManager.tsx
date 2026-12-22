"use client";

import { useState, useTransition } from "react";
import { colorMap } from "@/lib/colors";
import { RETRY, shrinkImage } from "@/lib/shrink-image";
import type { GalleryItem } from "@/lib/site";
import { deleteGalleryItem, saveGalleryItem } from "./gallery-actions";
import { useEditorScroll } from "./use-editor-scroll";

const COLORS = ["blue", "red", "yellow", "green"] as const;
const input =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-shadow placeholder:text-muted/70 focus:border-google-blue focus:ring-4 focus:ring-blue-tint";
const label = "mb-1.5 block text-sm font-medium text-ink-soft";
const card = "rounded-[1.75rem] border-[3px] border-ink bg-white shadow-[0_6px_0_var(--color-ink)]";

type Draft = Partial<GalleryItem>;

export default function GalleryManager(props: { items: GalleryItem[]; version: string; canSave: boolean }) {
  // after a save, show the list the save returned (the stored list can take a moment to catch up)
  const [saved, setSaved] = useState<{ items: GalleryItem[]; version: string } | null>(null);
  const items = saved?.items ?? props.items;
  const version = saved?.version ?? props.version;
  const [draft, setDraft] = useState<Draft | null>(null);
  const editorRef = useEditorScroll<HTMLFormElement>(draft ? draft.id || "new" : null);
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function open(d: Draft) {
    setDraft(d);
    setPhoto(null);
    setError("");
  }

  async function pickPhoto(file?: File) {
    if (!file) return;
    try {
      const small = await shrinkImage(file, { max: 1280, targetBytes: 250_000 });
      setPhoto({ file: small, url: URL.createObjectURL(small) });
      setError("");
    } catch {
      setError("Could not read that picture. Try a JPG or PNG.");
    }
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!photo && !draft?.image) {
      setError("Please choose a photo.");
      return;
    }
    const fd = new FormData(e.currentTarget);
    fd.delete("photo");
    if (photo) fd.set("image", photo.file);
    fd.set("v", version);
    start(async () => {
      try {
        const r = await saveGalleryItem(fd);
        if (r.ok) {
          setSaved({ items: r.items, version: r.version });
          setDraft(null);
        } else setError(r.error);
      } catch {
        setError(RETRY);
      }
    });
  }

  function remove(g: GalleryItem) {
    if (!confirm(`Delete the photo "${g.title}"? This cannot be undone.`)) return;
    setBusyId(g.id);
    start(async () => {
      try {
        const r = await deleteGalleryItem(g.id, version);
        if (!r.ok) alert(r.error);
        else {
          setSaved({ items: r.items, version: r.version });
          if (draft?.id === g.id) setDraft(null);
        }
      } catch {
        alert(RETRY);
      }
      setBusyId(null);
    });
  }

  const shownPhoto = photo?.url ?? draft?.image;


  // the editor opens where the item is in the list (a new one: at the top)
  const editor = draft && (
    <form key={draft.id ?? "new"} onSubmit={submit} ref={editorRef} className={`${card} scroll-mt-52 md:scroll-mt-44 grid gap-5 p-6 md:grid-cols-2 md:p-8`}>
      <h3 className="text-xl font-bold text-ink md:col-span-2">{draft.id ? "Edit photo" : "New photo"}</h3>
      <input type="hidden" name="id" value={draft.id ?? ""} />

      <div className="md:col-span-2">
        <span className={label}>Photo</span>
        <div className="flex flex-wrap items-center gap-4">
          <div className={`flex h-36 w-56 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line ${shownPhoto ? "" : "bg-surface-2"}`}>
            {shownPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element -- preview of the admin's own photo
              <img src={shownPhoto} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="text-sm text-muted">No photo</span>
            )}
          </div>
          <label className="btn-pop cursor-pointer rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink">
            {shownPhoto ? "Change photo" : "Choose photo"}
            <input name="photo" type="file" accept="image/*" aria-label="Gallery photo" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
          </label>
        </div>
      </div>

      <div>
        <label htmlFor="ga-title" className={label}>Caption</label>
        <input id="ga-title" name="title" required maxLength={40} defaultValue={draft.title} placeholder="Web Workshop" className={input} />
      </div>
      <fieldset>
        <legend className={label}>Colour</legend>
        <div className="flex gap-3">
          {COLORS.map((c) => (
            <label key={c} className="cursor-pointer" title={c}>
              <input type="radio" name="color" value={c} defaultChecked={(draft.color ?? "yellow") === c} className="peer sr-only" aria-label={c} />
              <span className={`block h-10 w-10 rounded-full border-[3px] border-transparent ${colorMap[c].bg} peer-checked:border-ink peer-checked:ring-2 peer-checked:ring-white peer-focus-visible:ring-4`} />
            </label>
          ))}
        </div>
      </fieldset>

      {error && <p role="alert" className="rounded-xl bg-red-tint px-4 py-3 text-sm font-medium text-google-red md:col-span-2">{error}</p>}

      <div className="flex gap-3 md:col-span-2">
        <button type="submit" disabled={pending} className="btn-pop rounded-full bg-google-blue-dark px-8 py-3.5 font-semibold text-white disabled:opacity-70">
          {pending ? "Saving…" : "Save photo"}
        </button>
        <button type="button" onClick={() => setDraft(null)} className="rounded-full px-6 py-3.5 font-semibold text-ink hover:bg-surface-2">Cancel</button>
      </div>
    </form>
  );
  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-ink">Gallery</h2>
        {!draft && (
          <button onClick={() => open({ color: "yellow" })} className="btn-pop rounded-full bg-google-blue-dark px-6 py-3 text-sm font-semibold text-white">
            + Add photo
          </button>
        )}
      </div>

      {draft && !draft.id && <div className="mt-6">{editor}</div>}

      {items.length > 0 && (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((g) => draft?.id === g.id ? <li key={g.id} className="sm:col-span-2 lg:col-span-3">{editor}</li> : (
            <li key={g.id} className={`${card} overflow-hidden`}>
              <div className={`aspect-[4/3] ${colorMap[g.color].bg}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- admin's own photo */}
                <img src={g.image} alt="" loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center gap-3 border-t-[3px] border-ink p-4">
                <span className={`h-3 w-3 shrink-0 rounded-full ${colorMap[g.color].bg}`} />
                <p className="min-w-0 flex-1 truncate font-display text-lg font-bold text-ink">{g.title}</p>
              </div>
              <div className="flex gap-2 px-4 pb-4">
                <button onClick={() => open(g)} className="rounded-full border-2 border-ink bg-white px-5 py-2 text-sm font-semibold text-ink hover:bg-blue-tint">Edit</button>
                <button onClick={() => remove(g)} disabled={busyId === g.id} className="rounded-full border-2 border-google-red bg-white px-5 py-2 text-sm font-semibold text-google-red hover:bg-red-tint disabled:opacity-60">
                  {busyId === g.id ? "Deleting…" : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {!items.length && !draft && <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-muted">No photos yet. Add the first one.</p>}
    </section>
  );
}
