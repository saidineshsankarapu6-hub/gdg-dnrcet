// Where admin changes are saved.
// - Live site: Vercel Blob (free), switched on by the BLOB_READ_WRITE_TOKEN setting
//   that Vercel adds when a Blob store is connected to the project.
// - On this computer without that setting: the .data folder (ignored by git).

import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";

const LOCAL = path.join(process.cwd(), ".data");
const blobOn = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** Saving needs Blob on the live site; on this computer LOCAL_STORE=1 (in .env.local) allows the .data folder. */
export function canSave() {
  return blobOn() || process.env.LOCAL_STORE === "1";
}

export async function readJson<T>(name: string): Promise<T | null> {
  try {
    if (blobOn()) {
      // skip the CDN copy so a fresh save is read straight away
      const res = await get(`data/${name}`, { access: "public", useCache: false });
      if (!res) return null;
      return JSON.parse(await new Response(res.stream).text()) as T;
    }
    return JSON.parse(await readFile(path.join(LOCAL, name), "utf8")) as T;
  } catch {
    return null;
  }
}

export async function writeJson(name: string, data: unknown) {
  const body = JSON.stringify(data, null, 2);
  if (blobOn()) {
    await put(`data/${name}`, body, {
      access: "public",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return;
  }
  await mkdir(LOCAL, { recursive: true });
  await writeFile(path.join(LOCAL, name), body);
}

const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

/** Saves a picture and returns the address to show it from. */
export async function saveImage(file: File, folder: string): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Use a JPG, PNG or WebP picture.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("That picture is too big.");
  const name = `${randomBytes(8).toString("hex")}.${ext}`;
  if (blobOn()) {
    const blob = await put(`${folder}/${name}`, file, { access: "public", contentType: file.type, addRandomSuffix: false });
    return blob.url;
  }
  await mkdir(path.join(LOCAL, "uploads"), { recursive: true });
  await writeFile(path.join(LOCAL, "uploads", name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

/** Removes a picture saved by saveImage. Anything else is left alone. */
export async function deleteImage(url?: string) {
  if (!url) return;
  try {
    if (url.startsWith("/uploads/")) {
      const name = path.basename(url);
      if (/^[a-f0-9]{16}\.(webp|jpg|png)$/.test(name)) await unlink(path.join(LOCAL, "uploads", name));
    } else if (blobOn() && url.includes(".blob.vercel-storage.com/")) {
      await del(url);
    }
  } catch {
    // already gone
  }
}

/** For the local /uploads route: reads a picture from the .data folder. */
export async function readLocalImage(name: string) {
  if (blobOn() || !/^[a-f0-9]{16}\.(webp|jpg|png)$/.test(name)) return null;
  try {
    const ext = name.split(".").pop()!;
    const type = Object.keys(TYPES).find((t) => TYPES[t] === ext)!;
    return { body: await readFile(path.join(LOCAL, "uploads", name)), type };
  } catch {
    return null;
  }
}
