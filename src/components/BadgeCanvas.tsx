"use client";

import { useEffect, useState } from "react";
import { colorMap, type ColorKey } from "@/lib/colors";
import { site } from "@/lib/site";

export type Badge = { name: string; branch: string; color: ColorKey; photo?: HTMLCanvasElement | null };
const MEMBER_TAG = "GDG On-Campus Member";
const W = 1080, H = 1440, INK = "#202124";

let logo: Promise<HTMLImageElement | null> | null = null;
export const loadLogo = () => (logo ??= new Promise((done) => {
  const i = new Image();
  i.onload = () => done(i);
  i.onerror = () => { logo = null; done(null); }; // try again next time
  i.src = "/gdg-logo.png";
}));
export const atMost = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);

/** Rounded box built from arcs, since older phone browsers lack ctx.roundRect. */
export function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function draw(ctx: CanvasRenderingContext2D, img: HTMLImageElement | null, font: string, b: Badge) {
  const onColor = b.color === "yellow" ? INK : "#fff";
  const fit = (text: string, size: number, max: number) => {
    do ctx.font = `700 ${size}px ${font}`; while (ctx.measureText(text).width > max && (size -= 4) > 40);
    return size;
  };
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath();
  box(ctx, 8, 8, W - 16, H - 16, 90);
  ctx.clip();

  // coloured top with the site's grid
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = colorMap[b.color].hex;
  ctx.fillRect(0, 0, W, 900);
  ctx.fillStyle = "rgba(255,255,255,.17)";
  for (let i = 60; i < W; i += 60) ctx.fillRect(i, 0, 2, 900);
  for (let i = 60; i < 900; i += 60) ctx.fillRect(0, i, W, 2);
  ctx.fillStyle = INK;
  ctx.fillRect(0, 896, W, 8);

  // header line
  ctx.fillStyle = onColor;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 50px ${font}`;
  ctx.fillText(site.chapter, 80, 145);
  ctx.textAlign = "right";
  ctx.fillText(site.collegeShort, W - 80, 145);

  // photo, or the logo when there is none
  const cx = W / 2, cy = 520, r = 280;
  ctx.fillStyle = INK;
  ctx.beginPath();
  for (let d = 0; d <= 34; d += 2) { ctx.moveTo(cx + d + r + 8, cy + d); ctx.arc(cx + d, cy + d, r + 8, 0, Math.PI * 2); }
  ctx.fill();
  if (b.photo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const s = Math.max((2 * r) / b.photo.width, (2 * r) / b.photo.height);
    ctx.drawImage(b.photo, cx - (b.photo.width * s) / 2, cy - (b.photo.height * s) / 2, b.photo.width * s, b.photo.height * s);
    ctx.restore();
    if (img) ctx.drawImage(img, cx + 110, cy + 90, 210, 210);
  } else {
    if (img) ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
  }

  // member tag: on every badge, across the colour line
  ctx.font = `700 46px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const tw = ctx.measureText(MEMBER_TAG).width + 110;
  ctx.fillStyle = INK;
  ctx.beginPath();
  for (let d = 0; d <= 12; d += 2) box(ctx, cx - tw / 2 + d, 854 + d, tw, 92, 46);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  box(ctx, cx - tw / 2 + 7, 861, tw - 14, 78, 39);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.fillText(MEMBER_TAG, cx, 903);
  ctx.textBaseline = "alphabetic";

  // name and branch
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  const name = b.name.trim() || "Your Name";
  const size = fit(name, 128, W - 140);
  ctx.fillText(name, cx, 1085 + size * 0.2);
  const branch = (b.branch.trim() || "Developer").toUpperCase();
  fit(branch, 46, W - 300);
  const pw = ctx.measureText(branch).width + 100;
  ctx.fillStyle = INK;
  ctx.beginPath();
  box(ctx, cx - pw / 2, 1200, pw, 92, 46);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.fillText(branch, cx, 1249);
  ["#4285f4", "#ea4335", "#fbbc04", "#34a853"].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect((i * W) / 4, H - 80, W / 4, 80); });
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 12;
  ctx.beginPath();
  box(ctx, 8, 8, W - 16, H - 16, 90);
  ctx.stroke();
}

/** Draws the badge and returns it as a PNG. `scale` makes a lighter preview. */
export async function renderBadge(badge: Badge, scale = 1) {
  const font = getComputedStyle(document.querySelector("h1, h2") ?? document.body).fontFamily;
  // never wait forever on a slow connection: draw with what has arrived
  const [img] = await Promise.all([atMost(loadLogo(), 6000), atMost(document.fonts.load(`700 40px ${font}`).catch(() => null), 3000)]);
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  // plain memory, not the graphics chip, which phones may clear at any time
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no canvas");
  ctx.scale(scale, scale);
  draw(ctx, img, font, badge);
  return new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("no image"))), "image/png"));
}

/** Shows the badge as an ordinary picture, drawn exactly like the downloaded one. */
export default function BadgeCanvas({ badge }: { badge: Badge }) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    let live = true;
    // redraw once typing pauses, not for every letter
    const wait = setTimeout(() => {
      renderBadge(badge, 0.6).then((blob) => { if (live) setSrc(URL.createObjectURL(blob)); }, () => {});
    }, 80);
    return () => { live = false; clearTimeout(wait); };
  }, [badge]);

  // free the previous picture once a new one replaces it
  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);

  return (
    <div className={`aspect-[3/4] w-full overflow-hidden rounded-[8.3%/6.25%] shadow-[0_18px_36px_rgba(32,33,36,0.28)] ${src ? "" : colorMap[badge.color].bg}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- made in the browser, nothing to optimise */}
      {src && <img src={src} alt={`Member badge for ${badge.name || "your name"}`} width={W} height={H} className="block h-full w-full" />}
    </div>
  );
}
