"use client";

import { useEffect, useRef, type RefObject } from "react";
import { colorMap, type ColorKey } from "@/lib/colors";
import { site } from "@/lib/site";

export type Badge = { name: string; branch: string; color: ColorKey; photo?: ImageBitmap | null };
const MEMBER_TAG = "GDG On-Campus Member";
const W = 1080, H = 1440, INK = "#202124";

let logo: Promise<HTMLImageElement> | null = null;
const loadLogo = () => (logo ??= new Promise((ok, fail) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = fail;
  i.src = "/gdg-logo.png";
}));

function draw(ctx: CanvasRenderingContext2D, img: HTMLImageElement, font: string, b: Badge) {
  const onColor = b.color === "yellow" ? INK : "#fff";
  const fit = (text: string, size: number, max: number) => {
    do ctx.font = `700 ${size}px ${font}`; while (ctx.measureText(text).width > max && (size -= 4) > 40);
    return size;
  };
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(8, 8, W - 16, H - 16, 90);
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
    ctx.drawImage(img, cx + 110, cy + 90, 210, 210);
  } else {
    ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
  }

  // member tag: on every badge, across the colour line
  ctx.font = `700 46px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const tw = ctx.measureText(MEMBER_TAG).width + 110;
  ctx.fillStyle = INK;
  ctx.beginPath();
  for (let d = 0; d <= 12; d += 2) ctx.roundRect(cx - tw / 2 + d, 854 + d, tw, 92, 46);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(cx - tw / 2 + 7, 861, tw - 14, 78, 39);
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
  ctx.roundRect(cx - pw / 2, 1200, pw, 92, 46);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.fillText(branch, cx, 1249);
  ["#4285f4", "#ea4335", "#fbbc04", "#34a853"].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect((i * W) / 4, H - 80, W / 4, 80); });
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.roundRect(8, 8, W - 16, H - 16, 90);
  ctx.stroke();
}

/** Draws the badge. The preview and the downloaded picture are the same canvas. */
export default function BadgeCanvas({ badge, canvasRef, className = "" }: { badge: Badge; canvasRef?: RefObject<HTMLCanvasElement | null>; className?: string }) {
  const own = useRef<HTMLCanvasElement>(null);
  const ref = canvasRef ?? own;

  useEffect(() => {
    let live = true;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const font = getComputedStyle(canvas).fontFamily;
    Promise.all([loadLogo(), document.fonts.load(`700 40px ${font}`)]).then(([img]) => { if (live) draw(ctx, img, font, badge); });
    return () => { live = false; };
  }, [badge, ref]);

  return (
    <canvas ref={ref} width={W} height={H} role="img" aria-label={`Badge for ${badge.name || "your name"}`}
      className={`block h-auto w-full font-display drop-shadow-[0_24px_28px_rgba(32,33,36,0.25)] ${className}`} />
  );
}
