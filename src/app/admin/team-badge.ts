// Draws a team badge, entirely in the browser. Nothing here is uploaded or saved:
// the photo stays on the admin's device and the badge is only downloaded.

import { atMost, box, loadLogo } from "@/components/BadgeCanvas";
import { brandShape, type BrandKey } from "@/components/Brand";
import { colorMap, type ColorKey } from "@/lib/colors";
import { site } from "@/lib/site";

export type TeamBadge = {
  name: string;
  role: string;
  team: { name: string; color: ColorKey; logo: BrandKey | "gdg" };
  photo?: HTMLCanvasElement | null;
};

const W = 1080, H = 1440, INK = "#202124";
const GOOGLE = ["#4285f4", "#ea4335", "#fbbc04", "#34a853"];

/** "2026–27": the academic year, starting in July. */
function season(now = new Date()) {
  const y = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return `${y}–${String((y + 1) % 100).padStart(2, "0")}`;
}

/** A short ID such as GDG-WEB-4821, the same every time for the same person and team. */
export function badgeId(b: Pick<TeamBadge, "name" | "team">) {
  const words = b.team.name.split(/\s+/).filter((w) => w && !/^team$/i.test(w));
  const code = (words.length === 1 ? words[0].slice(0, 3) : words.map((w) => w[0]).join("").slice(0, 4)).toUpperCase().replace(/[^A-Z]/g, "") || "GDG";
  let h = 7;
  for (const c of `${b.name.trim().toLowerCase()}|${b.team.name}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return `GDG-${code}-${String(h % 10000).padStart(4, "0")}`;
}

/** A logo in a square at (x, y): product logos are drawn from their outline, the GDG logo from its picture. */
function drawLogo(ctx: CanvasRenderingContext2D, logo: TeamBadge["team"]["logo"], gdg: HTMLImageElement | null, x: number, y: number, size: number, fill?: string) {
  if (logo === "gdg") {
    if (gdg) ctx.drawImage(gdg, x, y, size, size);
    return;
  }
  const { d, hex, box: vb } = brandShape(logo);
  const [minX, minY, bw, bh] = vb.split(" ").map(Number);
  const k = size / Math.max(bw, bh);
  ctx.save();
  ctx.translate(x + (size - bw * k) / 2, y + (size - bh * k) / 2);
  ctx.scale(k, k);
  ctx.translate(-minX, -minY);
  ctx.fillStyle = fill ?? hex;
  ctx.fill(new Path2D(d));
  ctx.restore();
}

/** Google colours around a point (a gentle fallback for browsers without conic gradients). */
function rainbow(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  if ("createConicGradient" in ctx) {
    const g = ctx.createConicGradient(-Math.PI / 2, cx, cy);
    [...GOOGLE, GOOGLE[0]].forEach((c, i) => g.addColorStop(i / 4, c));
    return g;
  }
  const g = (ctx as CanvasRenderingContext2D).createLinearGradient(0, 0, W, H);
  GOOGLE.forEach((c, i) => g.addColorStop(i / 3, c));
  return g;
}

function draw(ctx: CanvasRenderingContext2D, gdg: HTMLImageElement | null, font: string, b: TeamBadge) {
  const tone = colorMap[b.team.color].hex;
  const onTone = b.team.color === "yellow" ? INK : "#fff";
  const fit = (text: string, size: number, max: number, weight = 700) => {
    do ctx.font = `${weight} ${size}px ${font}`; while (ctx.measureText(text).width > max && (size -= 4) > 34);
    return size;
  };
  /** letter-spaced text, centred (canvas letterSpacing is not in every phone browser) */
  const spaced = (text: string, x: number, y: number, gap: number) => {
    const widths = [...text].map((c) => ctx.measureText(c).width);
    let at = x - (widths.reduce((a, w) => a + w, 0) + gap * (text.length - 1)) / 2;
    ctx.textAlign = "left";
    [...text].forEach((c, i) => { ctx.fillText(c, at, y); at += widths[i] + gap; });
  };

  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath();
  box(ctx, 8, 8, W - 16, H - 16, 90);
  ctx.clip();

  // deep ink card with a dotted grid, a glow in the team colour and a big faint team logo
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#2b2d31");
  bg.addColorStop(1, "#121316");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,.07)";
  for (let x = 30; x < W; x += 40) for (let y = 30; y < H; y += 40) ctx.fillRect(x, y, 3, 3);
  const glow = ctx.createRadialGradient(W / 2, 590, 40, W / 2, 590, 620);
  glow.addColorStop(0, tone + "88");
  glow.addColorStop(1, tone + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.translate(-170, 760);
  ctx.rotate(-0.22);
  drawLogo(ctx, b.team.logo, gdg, 0, 0, 760, "#fff");
  ctx.restore();
  // two soft foil streaks
  ctx.fillStyle = "rgba(255,255,255,.045)";
  for (const [x, w] of [[180, 120], [360, 40]]) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w - 520, H); ctx.lineTo(x - 520, H);
    ctx.fill();
  }

  // header
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 44px ${font}`;
  ctx.textAlign = "left";
  ctx.fillText(site.chapter, 84, 132);
  ctx.textAlign = "right";
  ctx.fillText(site.collegeShort, W - 84, 132);
  ctx.font = `700 42px ${font}`;
  ctx.fillStyle = rainbow(ctx, W / 2, 205);
  spaced("★ CORE TEAM ★", W / 2, 222, 12);

  // hexagon photo frame: one Google colour per edge, with a solid shadow in the team colour
  const cx = W / 2, cy = 590, R = 290;
  const hex = (r: number, dx = 0, dy = 0) => Array.from({ length: 6 }, (_, i) => [cx + dx + r * Math.cos((Math.PI / 3) * i), cy + dy + r * Math.sin((Math.PI / 3) * i)]);
  const path = (pts: number[][]) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  ctx.fillStyle = tone;
  path(hex(R, 22, 22));
  ctx.fill();
  path(hex(R));
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.save();
  path(hex(R - 10));
  ctx.clip();
  if (b.photo) {
    const s = Math.max((2 * R) / b.photo.width, (2 * R) / b.photo.height);
    ctx.drawImage(b.photo, cx - (b.photo.width * s) / 2, cy - (b.photo.height * s) / 2, b.photo.width * s, b.photo.height * s);
  } else {
    drawLogo(ctx, b.team.logo, gdg, cx - 170, cy - 170, 340);
  }
  ctx.restore();
  const pts = hex(R);
  ctx.lineWidth = 22;
  ctx.lineCap = "round";
  pts.forEach(([x, y], i) => {
    const [nx, ny] = pts[(i + 1) % 6];
    ctx.strokeStyle = [GOOGLE[0], GOOGLE[1], GOOGLE[2], GOOGLE[3], GOOGLE[0], GOOGLE[1]][i];
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
  });

  // team logo medallion on the frame
  const mx = cx + 222, my = cy + 205;
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(mx + 8, my + 8, 96, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(mx, my, 96, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  drawLogo(ctx, b.team.logo, gdg, mx - 58, my - 58, 116);

  // name, role and team
  const name = b.name.trim() || "Your Name";
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  const size = fit(name, 116, W - 160, 700);
  ctx.fillText(name, cx, 975 + size * 0.15);
  const role = (b.role.trim() || "Core Member").toUpperCase();
  fit(role, 44, W - 320);
  const rw = ctx.measureText(role).width + 110;
  ctx.fillStyle = "#000";
  ctx.beginPath(); box(ctx, cx - rw / 2 + 8, 1032 + 8, rw, 90, 45); ctx.fill();
  ctx.fillStyle = tone;
  ctx.beginPath(); box(ctx, cx - rw / 2, 1032, rw, 90, 45); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = "#fff"; ctx.stroke();
  ctx.fillStyle = onTone;
  ctx.textBaseline = "middle";
  ctx.fillText(role, cx, 1078);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "rgba(255,255,255,.78)";
  fit(`${b.team.name}  ·  Season ${season()}`, 40, W - 200, 600);
  ctx.fillText(`${b.team.name}  ·  Season ${season()}`, cx, 1195);

  // four-colour rule, badge ID and a holographic seal
  GOOGLE.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); box(ctx, 90 + i * 228, 1238, 216, 12, 6); ctx.fill(); });
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,.5)";
  ctx.font = `600 28px ${font}`;
  spacedLeft(ctx, "BADGE ID", 96, 1312, 6);
  ctx.fillStyle = "#fff";
  ctx.font = `700 46px ${font}`;
  ctx.fillText(badgeId(b), 96, 1366);
  const sx = W - 170, sy = 1334;
  ctx.fillStyle = rainbow(ctx, sx, sy);
  ctx.beginPath(); ctx.arc(sx, sy, 72, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(sx, sy, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  star(ctx, sx, sy - 6, 24, 10);
  ctx.font = `700 17px ${font}`;
  ctx.textAlign = "center";
  ctx.fillText("OFFICIAL", sx, sy + 34);
  ctx.restore();

  // holographic rim
  ctx.lineWidth = 16;
  ctx.strokeStyle = rainbow(ctx, W / 2, H / 2);
  ctx.beginPath(); box(ctx, 10, 10, W - 20, H - 20, 88); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255,255,255,.35)";
  ctx.beginPath(); box(ctx, 26, 26, W - 52, H - 52, 74); ctx.stroke();
}

function spacedLeft(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, gap: number) {
  for (const c of text) { ctx.fillText(c, x, y); x += ctx.measureText(c).width + gap; }
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, outer: number, inner: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? inner : outer, a = -Math.PI / 2 + (Math.PI / 5) * i;
    ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
  }
  ctx.closePath();
  ctx.fill();
}

/** Draws the team badge and returns it as a PNG. `scale` makes a lighter preview. */
export async function renderTeamBadge(badge: TeamBadge, scale = 1) {
  const font = getComputedStyle(document.querySelector("h1, h2") ?? document.body).fontFamily;
  const [gdg] = await Promise.all([
    atMost(loadLogo(), 6000),
    atMost(Promise.all([document.fonts.load(`700 40px ${font}`)]).catch(() => null), 3000),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no canvas");
  ctx.scale(scale, scale);
  draw(ctx, gdg, font, badge);
  return new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("no image"))), "image/png"));
}
