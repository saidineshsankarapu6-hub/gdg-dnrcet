// Runs in the browser: makes photos small before they are uploaded, to save storage and load fast.

type Options = {
  /** longest side in pixels */
  max: number;
  /** crop to a centred square (team photos) */
  square?: boolean;
  /** stop lowering quality once the file is this small */
  targetBytes: number;
};

export async function shrinkImage(file: File, { max, square, targetBytes }: Options): Promise<File> {
  const bmp = await createImageBitmap(file);
  let sx = 0, sy = 0, sw = bmp.width, sh = bmp.height;
  if (square) {
    const side = Math.min(sw, sh);
    sx = (sw - side) / 2;
    sy = (sh - side) / 2;
    sw = sh = side;
  }
  const k = Math.min(1, max / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * k);
  canvas.height = Math.round(sh * k);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  bmp.close();

  const encode = (type: string, q: number) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, q));
  // WebP is much smaller than JPEG; older browsers fall back to JPEG
  let blob = await encode("image/webp", 0.8);
  const type = blob?.type === "image/webp" ? "image/webp" : "image/jpeg";
  if (type === "image/jpeg") blob = await encode(type, 0.8);
  for (const q of [0.62, 0.45]) {
    if (!blob || blob.size <= targetBytes) break;
    blob = await encode(type, q);
  }
  if (!blob) throw new Error("bad image");
  return new File([blob], type === "image/webp" ? "photo.webp" : "photo.jpg", { type });
}

/** A message for when the server could not be reached (or the site was just updated). */
export const RETRY = "Could not reach the server. Please refresh the page and try again.";
