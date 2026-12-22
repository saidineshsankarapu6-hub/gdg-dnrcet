import { cacheLife, cacheTag } from "next/cache";
import type { GalleryItem } from "./site";
import { readJson, readVersioned } from "./store";

export const GALLERY_TAG = "gallery";
export const GALLERY_FILE = "gallery.json";

/** All gallery photos, newest first, as the admin last saved them. */
export async function getGallery(): Promise<GalleryItem[]> {
  "use cache";
  cacheTag(GALLERY_TAG); // the admin's save refreshes this straight away
  cacheLife("days"); // only a fallback
  return (await readJson<GalleryItem[]>(GALLERY_FILE)) ?? [];
}

/** The saved photos with their version, for the admin page. */
export async function readGalleryVersioned() {
  const v = await readVersioned<GalleryItem[]>(GALLERY_FILE);
  return { items: v.data ?? [], version: v.version };
}
