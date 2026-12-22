"use client";

import { useState, useTransition } from "react";
import { colorMap } from "@/lib/colors";
import { formatWhen, splitEvents } from "@/lib/event-format";
import type { EventItem } from "@/lib/site";
import { deleteEvent, saveEvent } from "./events-actions";

const COLORS = ["blue", "red", "yellow", "green"] as const;
const input =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-shadow placeholder:text-muted/70 focus:border-google-blue focus:ring-4 focus:ring-blue-tint";
const label = "mb-1.5 block text-sm font-medium text-ink-soft";
const card = "rounded-[1.75rem] border-[3px] border-ink bg-white shadow-[0_6px_0_var(--color-ink)]";

/** Shrinks a photo to at most 1600px wide/high so it uploads and loads fast. */
async function shrink(file: File): Promise<File> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const toBlob = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.85));
  let blob = await toBlob("image/webp");
  if (!blob || blob.type !== "image/webp") blob = await toBlob("image/jpeg");
  if (!blob) throw new Error("bad image");
  return new File([blob], blob.type === "image/webp" ? "photo.webp" : "photo.jpg", { type: blob.type });
}

type Draft = Partial<EventItem>;

export default function EventsManager({ events, canSave }: { events: EventItem[]; canSave: boolean }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const { upcoming, past } = splitEvents(events);

  function open(d: Draft) {
    setDraft(d);
    setPhoto(null);
    setRemovePhoto(false);
    setError("");
  }

  async function pickPhoto(file?: File) {
    if (!file) return;
    try {
      const small = await shrink(file);
      setPhoto({ file: small, url: URL.createObjectURL(small) });
      setRemovePhoto(false);
      setError("");
    } catch {
      setError("Could not read that picture. Try a JPG or PNG.");
    }
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.delete("photo");
    if (photo) fd.set("image", photo.file);
    if (removePhoto) fd.set("removeImage", "1");
    start(async () => {
      const r = await saveEvent(undefined, fd);
      if (r?.ok) setDraft(null);
      else setError(r?.error ?? "Could not save.");
    });
  }

  function remove(ev: EventItem) {
    if (!confirm(`Delete "${ev.title}"? This cannot be undone.`)) return;
    setBusyId(ev.id);
    start(async () => {
      const r = await deleteEvent(ev.id);
      setBusyId(null);
      if (!r?.ok) alert(r?.error ?? "Could not delete.");
      else if (draft?.id === ev.id) setDraft(null);
    });
  }

  const shownPhoto = photo?.url ?? (removePhoto ? undefined : draft?.image);

  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl font-bold text-ink">Events</h2>
        {!draft && (
          <button onClick={() => open({ status: "upcoming", color: "blue" })} className="btn-pop rounded-full bg-google-blue-dark px-6 py-3 text-sm font-semibold text-white">
            + Add event
          </button>
        )}
      </div>

      {!canSave && (
        <p className="mt-5 rounded-2xl bg-yellow-tint px-5 py-4 text-sm font-medium text-ink">
          Saving is not switched on yet. Connect a Blob store to this project in Vercel, then redeploy.
        </p>
      )}

      {draft && (
        <form key={draft.id ?? "new"} onSubmit={submit} className={`${card} mt-6 grid gap-5 p-6 md:grid-cols-2 md:p-8`}>
          <h3 className="text-xl font-bold text-ink md:col-span-2">{draft.id ? "Edit event" : "New event"}</h3>
          <input type="hidden" name="id" value={draft.id ?? ""} />

          <div className="md:col-span-2">
            <label htmlFor="ev-title" className={label}>Title</label>
            <input id="ev-title" name="title" required maxLength={80} defaultValue={draft.title} placeholder="Web Workshop" className={input} />
          </div>
          <div>
            <label htmlFor="ev-date" className={label}>Date</label>
            <input id="ev-date" name="date" type="date" defaultValue={/^\d{4}-\d{2}-\d{2}$/.test(draft.date ?? "") ? draft.date : ""} className={input} />
          </div>
          <div>
            <label htmlFor="ev-time" className={label}>Time</label>
            <input id="ev-time" name="time" type="time" defaultValue={draft.time} className={input} />
          </div>
          <div>
            <label htmlFor="ev-venue" className={label}>Venue</label>
            <input id="ev-venue" name="venue" maxLength={80} defaultValue={draft.venue} placeholder="Seminar Hall" className={input} />
          </div>
          <div>
            <label htmlFor="ev-link" className={label}>Registration link</label>
            <input id="ev-link" name="link" type="url" maxLength={300} defaultValue={draft.link} placeholder="https://gdg.community.dev/…" className={input} />
          </div>

          <fieldset>
            <legend className={label}>Status</legend>
            <div className="flex gap-2">
              {(["upcoming", "past"] as const).map((s) => (
                <label key={s} className="cursor-pointer">
                  <input type="radio" name="status" value={s} defaultChecked={(draft.status ?? "upcoming") === s} className="peer sr-only" />
                  <span className="block rounded-full border-2 border-ink px-5 py-2 text-sm font-semibold capitalize text-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-blue-tint">{s}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className={label}>Colour</legend>
            <div className="flex gap-3">
              {COLORS.map((c) => (
                <label key={c} className="cursor-pointer" title={c}>
                  <input type="radio" name="color" value={c} defaultChecked={(draft.color ?? "blue") === c} className="peer sr-only" aria-label={c} />
                  <span className={`block h-10 w-10 rounded-full border-[3px] border-transparent ${colorMap[c].bg} peer-checked:border-ink peer-checked:ring-2 peer-checked:ring-white peer-focus-visible:ring-4`} />
                </label>
              ))}
            </div>
          </fieldset>

          <div className="md:col-span-2">
            <span className={label}>Photo</span>
            <div className="flex flex-wrap items-center gap-4">
              <div className={`flex h-28 w-44 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line ${shownPhoto ? "" : "bg-surface-2"}`}>
                {shownPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element -- preview of the admin's own photo
                  <img src={shownPhoto} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-sm text-muted">No photo</span>
                )}
              </div>
              <label className="btn-pop cursor-pointer rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink">
                {shownPhoto ? "Change photo" : "Choose photo"}
                <input name="photo" type="file" accept="image/*" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
              </label>
              {shownPhoto && (
                <button type="button" onClick={() => { setPhoto(null); setRemovePhoto(true); }} className="text-sm font-semibold text-google-red hover:underline">
                  Remove photo
                </button>
              )}
            </div>
          </div>

          {error && <p role="alert" className="rounded-xl bg-red-tint px-4 py-3 text-sm font-medium text-google-red md:col-span-2">{error}</p>}

          <div className="flex gap-3 md:col-span-2">
            <button type="submit" disabled={pending} className="btn-pop rounded-full bg-google-blue-dark px-8 py-3.5 font-semibold text-white disabled:opacity-70">
              {pending ? "Saving…" : "Save event"}
            </button>
            <button type="button" onClick={() => setDraft(null)} className="rounded-full px-6 py-3.5 font-semibold text-ink hover:bg-surface-2">Cancel</button>
          </div>
        </form>
      )}

      {[["Upcoming", upcoming], ["Past", past]].map(([title, list]) => (
        (list as EventItem[]).length > 0 && (
          <div key={title as string} className="mt-10">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-muted">{title as string}</h3>
            <ul className="grid gap-4">
              {(list as EventItem[]).map((ev) => (
                <li key={ev.id} className={`${card} flex flex-wrap items-center gap-4 p-4 md:flex-nowrap`}>
                  <div className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl ${colorMap[ev.color].bg}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin's own photo */}
                    {ev.image && <img src={ev.image} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg font-bold text-ink">{ev.title}</p>
                    <p className="truncate text-sm text-muted">{formatWhen(ev)}{ev.venue && ` · ${ev.venue}`}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => open(ev)} className="rounded-full border-2 border-ink bg-white px-5 py-2 text-sm font-semibold text-ink hover:bg-blue-tint">Edit</button>
                    <button onClick={() => remove(ev)} disabled={busyId === ev.id} className="rounded-full border-2 border-google-red bg-white px-5 py-2 text-sm font-semibold text-google-red hover:bg-red-tint disabled:opacity-60">
                      {busyId === ev.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )
      ))}
      {!events.length && !draft && <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-muted">No events yet. Add the first one.</p>}
    </section>
  );
}
