"use server";

import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { getAdmin } from "@/lib/admin";
import { EVENTS_FILE, EVENTS_TAG } from "@/lib/events";
import { events as starterEvents, type EventItem } from "@/lib/site";
import { canSave, deleteImages, readVersioned, saveImage, sweepImages, writeJson } from "@/lib/store";

/** ok results carry the saved list and its version, so the admin page updates at once. */
export type EventResult = { ok: true; events: EventItem[]; version: string } | { ok?: false; error: string };

const COLORS = ["blue", "red", "yellow", "green"] as const;
const NOT_CONNECTED = "Saving is not switched on yet: connect a Blob store in Vercel (see setup steps).";
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

async function load(atLeast: string) {
  const before = await readVersioned<EventItem[]>(EVENTS_FILE, atLeast);
  return { before, list: before.data ?? starterEvents };
}

export async function saveEvent(form: FormData): Promise<EventResult> {
  if (!(await getAdmin())) return { error: "Please sign in again." };
  if (!canSave()) return { error: NOT_CONNECTED };

  const title = text(form, "title", 80);
  const date = text(form, "date", 10);
  const time = text(form, "time", 5);
  const venue = text(form, "venue", 80);
  const link = text(form, "link", 300);
  const status = form.get("status") === "past" ? "past" : "upcoming";
  const color = COLORS.find((c) => c === form.get("color")) ?? "blue";

  if (!title) return { error: "Please add a title." };
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Please pick a valid date." };
  if (time && !/^\d{2}:\d{2}$/.test(time)) return { error: "Please pick a valid time." };
  if (link && !/^https?:\/\/\S+$/.test(link)) return { error: "The link should start with https://" };

  let loaded;
  try {
    loaded = await load(text(form, "v", 100));
  } catch {
    return { error: "Could not read the saved events. Please try again." };
  }
  const { before, list } = loaded;
  const id = text(form, "id", 40);
  const old = id ? list.find((e) => e.id === id) : undefined;
  if (id && !old) return { error: "This event was already deleted." };

  let image = old?.image;
  const file = form.get("image");
  const newPhoto = file instanceof File && file.size > 0;
  try {
    if (newPhoto) image = await saveImage(file, "events");
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not save the picture." };
  }
  if (form.get("removeImage") === "1" && !newPhoto) image = undefined;

  const event: EventItem = {
    id: old?.id ?? randomBytes(6).toString("hex"),
    title,
    date: date || "Date coming soon",
    ...(time && { time }),
    ...(venue && { venue }),
    status,
    color,
    ...(image && { image }),
    ...(link && { link }),
  };
  const next = old ? list.map((e) => (e.id === old.id ? event : e)) : [event, ...list];

  let version;
  try {
    version = await writeJson(EVENTS_FILE, next, before);
  } catch {
    if (newPhoto) await deleteImages([image]); // drop the photo that was just uploaded
    return { error: "Could not save. Please try again." };
  }
  if (old?.image !== image) await deleteImages([old?.image]); // free the replaced or removed photo
  updateTag(EVENTS_TAG);
  return { ok: true, events: next, version };
}

export async function deleteEvent(id: string, atLeast: string): Promise<EventResult> {
  if (!(await getAdmin())) return { error: "Please sign in again." };
  if (!canSave()) return { error: NOT_CONNECTED };
  let loaded;
  try {
    loaded = await load(String(atLeast).slice(0, 100));
  } catch {
    return { error: "Could not read the saved events. Please try again." };
  }
  const { before, list } = loaded;
  const next = list.filter((e) => e.id !== id);
  let version = before.version;
  if (next.length !== list.length) {
    try {
      version = await writeJson(EVENTS_FILE, next, before);
    } catch {
      return { error: "Could not delete. Please try again." };
    }
    // frees the deleted event's photo, and any photo left over from an earlier failed save
    await sweepImages("events", next.map((e) => e.image));
    updateTag(EVENTS_TAG);
  }
  return { ok: true, events: next, version };
}
