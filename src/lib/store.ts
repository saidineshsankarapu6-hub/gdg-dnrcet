// Where admin changes are saved.
// - Live site: Vercel Blob (free), switched on by the BLOB_READ_WRITE_TOKEN setting
//   that Vercel adds when a Blob store is connected to the project.
// - On this computer: the .data folder (ignored by git), when LOCAL_STORE=1.
//
// Blob serves an overwritten file's old copy for a while, so data is never
// overwritten: every save is a new file, the newest one wins, and older ones
// are deleted straight away so they don't use up storage.

import { randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";

const LOCAL = path.join(process.cwd(), ".data");
const blobOn = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** Saving needs Blob on the live site; on this computer LOCAL_STORE=1 (in .env.local) allows the .data folder. */
export function canSave() {
  return blobOn() || process.env.LOCAL_STORE === "1";
}

export type Folder = "events" | "team" | "gallery";

const base = (name: string) => name.replace(/\.json$/, "");

/** All saved versions of a data file, newest first. */
async function versions(name: string) {
  const { blobs } = await list({ prefix: `data/${base(name)}/`, limit: 1000 });
  return blobs.sort((a, b) => (a.pathname < b.pathname ? 1 : -1));
}

export type Versioned<T> = {
  data: T | null;
  /** the newest saved version's name ("" before the first save) */
  version: string;
  /** addresses of versions older than the newest; safe to delete after the next save */
  older: string[];
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Reads the newest version. Blob's file list can lag a moment behind a save, so
 * when `atLeast` names a version the caller has already seen, wait until it shows.
 */
export async function readVersioned<T>(name: string, atLeast = ""): Promise<Versioned<T>> {
  if (!blobOn()) {
    const data = await readFile(path.join(LOCAL, name), "utf8").then((t) => JSON.parse(t) as T, () => null);
    return { data, version: "", older: [] };
  }
  let found = await versions(name);
  for (let i = 0; i < 8 && atLeast && (found[0]?.pathname ?? "") < atLeast; i++) {
    await wait(400);
    found = await versions(name);
  }
  const [latest, ...older] = found;
  if (!latest) return { data: null, version: "", older: [] };
  // every version has its own address, so a cached copy is never out of date
  const res = await fetch(latest.url, { cache: "no-store" });
  if (!res.ok) throw new Error("Could not read saved data.");
  return { data: (await res.json()) as T, version: latest.pathname, older: older.map((b) => b.url) };
}

export async function readJson<T>(name: string): Promise<T | null> {
  try {
    return (await readVersioned<T>(name)).data;
  } catch {
    return null;
  }
}

/**
 * Saves a new version and returns its name. `before` is what readVersioned gave:
 * versions older than the one being replaced are deleted to free storage (the
 * replaced one is kept as a safety copy; a data file is only a few KB).
 */
export async function writeJson(name: string, data: unknown, before?: Versioned<unknown>): Promise<string> {
  const body = JSON.stringify(data); // minified: no spaces or line breaks
  if (!blobOn()) {
    await mkdir(LOCAL, { recursive: true });
    await writeFile(path.join(LOCAL, name), body);
    return "";
  }
  const pathname = `data/${base(name)}/${String(Date.now()).padStart(15, "0")}-${randomBytes(3).toString("hex")}.json`;
  await put(pathname, body, {
    access: "public",
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 31536000, // never changes, so it can be cached for good
  });
  if (before?.older.length) await del(before.older).catch(() => {});
  if (before && !before.version) await del(`data/${name}`).catch(() => {}); // the first, single-file format
  return pathname;
}

const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const LOCAL_NAME = /^(events|team|gallery)-[a-f0-9]{16}\.(webp|jpg|png)$/;

/** Saves a picture and returns the address to show it from. */
export async function saveImage(file: File, folder: Folder): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Use a JPG, PNG or WebP picture.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("That picture is too big.");
  const name = `${randomBytes(8).toString("hex")}.${ext}`;
  if (blobOn()) {
    const blob = await put(`${folder}/${name}`, file, {
      access: "public",
      contentType: file.type,
      addRandomSuffix: false,
      cacheControlMaxAge: 31536000,
    });
    return blob.url;
  }
  await mkdir(path.join(LOCAL, "uploads"), { recursive: true });
  await writeFile(path.join(LOCAL, "uploads", `${folder}-${name}`), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${folder}-${name}`;
}

/** Deletes pictures saved by saveImage (anything else is left alone), freeing their space. */
export async function deleteImages(urls: Iterable<string | undefined>) {
  const ours = [...urls].filter((u): u is string => Boolean(u));
  try {
    if (blobOn()) {
      const blobs = ours.filter((u) => u.includes(".blob.vercel-storage.com/"));
      if (blobs.length) await del(blobs);
      return;
    }
    for (const u of ours) {
      const f = path.basename(u);
      if (u.startsWith("/uploads/") && LOCAL_NAME.test(f)) await unlink(path.join(LOCAL, "uploads", f)).catch(() => {});
    }
  } catch {
    // left for the next clean-up
  }
}

/** Deletes every picture in a folder that is not in `keep`, so removed photos free their space. */
export async function sweepImages(folder: Folder, keep: Iterable<string | undefined>) {
  const wanted = new Set([...keep].filter(Boolean));
  try {
    if (blobOn()) {
      const { blobs } = await list({ prefix: `${folder}/`, limit: 1000 });
      const unused = blobs.map((b) => b.url).filter((u) => !wanted.has(u));
      if (unused.length) await del(unused);
      return;
    }
    const files = await readdir(path.join(LOCAL, "uploads")).catch(() => [] as string[]);
    for (const f of files) {
      if (f.startsWith(`${folder}-`) && LOCAL_NAME.test(f) && !wanted.has(`/uploads/${f}`)) await unlink(path.join(LOCAL, "uploads", f));
    }
  } catch {
    // tried again on the next save
  }
}

/** For the local /uploads route: reads a picture from the .data folder. */
export async function readLocalImage(name: string) {
  if (blobOn() || !LOCAL_NAME.test(name)) return null;
  try {
    const ext = name.split(".").pop()!;
    const type = Object.keys(TYPES).find((t) => TYPES[t] === ext)!;
    return { body: await readFile(path.join(LOCAL, "uploads", name)), type };
  } catch {
    return null;
  }
}
