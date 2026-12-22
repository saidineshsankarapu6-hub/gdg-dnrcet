// Badge lists are kept only in this browser (localStorage), never on the website's
// servers or database: photos and all, they stay on the admin's own device.

import { useSyncExternalStore } from "react";

const EMPTY: never[] = [];
const cache = new Map<string, { raw: string | null; list: unknown[] }>();
const CHANGED = "gdg:device-store";

function read<T>(key: string): T[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    // storage switched off (private mode): behave as empty
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.list as T[]; // same text, same list (React needs a stable value)
  let list: T[] = EMPTY;
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed)) list = parsed;
  } catch {
    // damaged entry: start again
  }
  cache.set(key, { raw, list });
  return list;
}

const subscribe = (cb: () => void) => {
  addEventListener("storage", cb); // another tab changed it
  addEventListener(CHANGED, cb);
  return () => {
    removeEventListener("storage", cb);
    removeEventListener(CHANGED, cb);
  };
};

/** A list saved on this device. `save` returns false when the device's storage is full. */
export function useDeviceList<T>(key: string): [T[], (next: T[]) => boolean] {
  const list = useSyncExternalStore(subscribe, () => read<T>(key), () => EMPTY as T[]);
  const save = (next: T[]) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      return false;
    }
    dispatchEvent(new Event(CHANGED));
    return true;
  };
  return [list, save];
}

/** Turns a photo (file, or the address of a saved team photo) into a small JPEG kept as text. */
export async function photoToText(source: File | string, max = 600): Promise<string> {
  const url = typeof source === "string" ? source : URL.createObjectURL(source);
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    await img.decode();
    const k = Math.min(1, max / Math.min(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.82);
  } finally {
    if (typeof source !== "string") URL.revokeObjectURL(url);
  }
}

/** Opens a photo kept as text (or a saved team photo's address), ready to draw on a badge. */
export async function textToPhoto(text?: string): Promise<HTMLCanvasElement | null> {
  if (!text) return null;
  const img = new Image();
  if (!text.startsWith("data:")) img.crossOrigin = "anonymous"; // a saved team photo's address
  img.src = text;
  try {
    await img.decode();
  } catch {
    return null; // e.g. that team photo was deleted since: draw the badge without it
  }
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  c.getContext("2d")!.drawImage(img, 0, 0);
  return c;
}

/** Saves a picture to the device's downloads. */
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export const fileSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "badge";
