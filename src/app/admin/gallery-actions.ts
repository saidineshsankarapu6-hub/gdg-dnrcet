"use server";

import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { getAdmin } from "@/lib/admin";
import { GALLERY_FILE, GALLERY_TAG } from "@/lib/gallery";
import type { GalleryItem } from "@/lib/site";
import { canSave, deleteImages, readVersioned, saveImage, sweepImages, writeJson } from "@/lib/store";

/** ok results carry the saved list and its version, so the admin page updates at once. */
export type GalleryResult = { ok: true; items: GalleryItem[]; version: string } | { ok?: false; error: string };

const COLORS = ["blue", "red", "yellow", "green"] as const;
const MAX_PHOTOS = 100;
const NOT_CONNECTED = "Saving is not switched on yet: connect a Blob store in Vercel (see setup steps).";
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

async function load(atLeast: string) {
  const before = await readVersioned<GalleryItem[]>(GALLERY_FILE, atLeast);
  return { before, list: before.data ?? [] };
}

export async function saveGalleryItem(form: FormData): Promise<GalleryResult> {
  if (!(await getAdmin())) return { error: "Please sign in again." };
  if (!canSave()) return { error: NOT_CONNECTED };

  const title = text(form, "title", 40);
  const color = COLORS.find((c) => c === form.get("color")) ?? "blue";
  if (!title) return { error: "Please add a caption." };

  let loaded;
  try {
    loaded = await load(text(form, "v", 100));
  } catch {
    return { error: "Could not read the saved gallery. Please try again." };
  }
  const { before, list } = loaded;
  const id = text(form, "id", 40);
  const old = id ? list.find((g) => g.id === id) : undefined;
  if (id && !old) return { error: "This photo was already deleted." };
  if (!old && list.length >= MAX_PHOTOS) return { error: `The gallery is full (${MAX_PHOTOS} photos). Delete an old one first.` };

  const file = form.get("image");
  const newPhoto = file instanceof File && file.size > 0;
  if (!newPhoto && !old) return { error: "Please choose a photo." };
  let image = old?.image ?? "";
  try {
    if (newPhoto) image = await saveImage(file, "gallery");
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not save the picture." };
  }

  const item: GalleryItem = { id: old?.id ?? randomBytes(6).toString("hex"), title, color, image };
  const next = old ? list.map((g) => (g.id === old.id ? item : g)) : [item, ...list];

  let version;
  try {
    version = await writeJson(GALLERY_FILE, next, before);
  } catch {
    if (newPhoto) await deleteImages([image]); // drop the photo that was just uploaded
    return { error: "Could not save. Please try again." };
  }
  if (old && old.image !== image) await deleteImages([old.image]); // free the replaced photo
  updateTag(GALLERY_TAG);
  return { ok: true, items: next, version };
}

export async function deleteGalleryItem(id: string, atLeast: string): Promise<GalleryResult> {
  if (!(await getAdmin())) return { error: "Please sign in again." };
  if (!canSave()) return { error: NOT_CONNECTED };
  let loaded;
  try {
    loaded = await load(String(atLeast).slice(0, 100));
  } catch {
    return { error: "Could not read the saved gallery. Please try again." };
  }
  const { before, list } = loaded;
  const next = list.filter((g) => g.id !== id);
  let version = before.version;
  if (next.length !== list.length) {
    try {
      version = await writeJson(GALLERY_FILE, next, before);
    } catch {
      return { error: "Could not delete. Please try again." };
    }
    // frees the deleted photo, and any photo left over from an earlier failed save
    await sweepImages("gallery", next.map((g) => g.image));
    updateTag(GALLERY_TAG);
  }
  return { ok: true, items: next, version };
}
