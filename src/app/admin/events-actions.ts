"use server";

import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { getAdmin } from "@/lib/admin";
import { EVENTS_FILE, EVENTS_TAG, readEvents } from "@/lib/events";
import type { EventItem } from "@/lib/site";
import { canSave, saveImage, sweepImages, writeJson } from "@/lib/store";

export type EventFormState = { ok?: boolean; error?: string } | undefined;

const COLORS = ["blue", "red", "yellow", "green"] as const;
const NOT_CONNECTED = "Saving is not switched on yet: connect a Blob store in Vercel (see setup steps).";

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

export async function saveEvent(_: EventFormState, form: FormData): Promise<EventFormState> {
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

  const list = await readEvents();
  const id = text(form, "id", 40);
  const old = id ? list.find((e) => e.id === id) : undefined;
  if (id && !old) return { error: "This event was already deleted." };

  let image = old?.image;
  const file = form.get("image");
  try {
    if (file instanceof File && file.size > 0) image = await saveImage(file, "events");
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not save the picture." };
  }
  if (form.get("removeImage") === "1" && !(file instanceof File && file.size > 0)) image = undefined;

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
  try {
    await writeJson(EVENTS_FILE, next);
  } catch {
    await sweepImages("events", list.map((e) => e.image)); // drop the photo that was just uploaded
    return { error: "Could not save. Please try again." };
  }
  await sweepImages("events", next.map((e) => e.image)); // frees replaced or removed photos
  updateTag(EVENTS_TAG);
  return { ok: true };
}

export async function deleteEvent(id: string): Promise<EventFormState> {
  if (!(await getAdmin())) return { error: "Please sign in again." };
  if (!canSave()) return { error: NOT_CONNECTED };
  const list = await readEvents();
  if (!list.some((e) => e.id === id)) return { ok: true };
  const next = list.filter((e) => e.id !== id);
  try {
    await writeJson(EVENTS_FILE, next);
  } catch {
    return { error: "Could not delete. Please try again." };
  }
  await sweepImages("events", next.map((e) => e.image)); // frees the deleted event's photo
  updateTag(EVENTS_TAG);
  return { ok: true };
}
