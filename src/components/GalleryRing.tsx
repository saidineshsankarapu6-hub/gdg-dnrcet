"use client";

import { useEffect, useRef } from "react";
import { colorMap, type ColorKey } from "@/lib/colors";
import type { GalleryItem } from "@/lib/site";
import { useOnScreen } from "@/lib/useOnScreen";
import Brand, { type BrandKey } from "./Brand";
import { IconRocket, IconSpark, IconTrophy, IconUsers } from "./Icons";

// Placeholder tiles, shown until the admin adds photos.
const placeholders: { label: string; color: ColorKey; Icon?: typeof IconRocket; brand?: BrandKey }[] = [
  { label: "Launch", color: "blue", Icon: IconRocket },
  { label: "Web Workshop", color: "red", brand: "chrome" },
  { label: "Study Jam", color: "yellow", Icon: IconSpark },
  { label: "Meetup", color: "green", Icon: IconUsers },
  { label: "Hackathon", color: "red", Icon: IconTrophy },
  { label: "AI Night", color: "blue", brand: "gemini" },
  { label: "Cloud Lab", color: "green", brand: "cloud" },
  { label: "App Day", color: "yellow", brand: "android" },
];
const DRIFT = -0.012; // degrees per ms

/** A 3D ring of tiles: spins by itself, and can be dragged or stepped. */
export default function GalleryRing({ photos = [] }: { photos?: GalleryItem[] }) {
  const count = photos.length || placeholders.length;
  const STEP = 360 / count;
  // ring size (in tile widths): wide enough that the tiles never overlap
  const R = count < 3 ? 1.4 : Math.max(1.4, 0.62 / Math.tan(Math.PI / count)).toFixed(2);
  const box = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const s = useRef({ angle: 0, target: null as number | null, hold: 0, v: DRIFT, drag: false, x: 0 });
  const active = useOnScreen(box);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - prev, 50);
      prev = now;
      const r = s.current;
      if (r.target !== null) {
        // glide to the chosen tile and rest there for a moment
        r.angle += (r.target - r.angle) * Math.min(1, dt * 0.008);
        r.hold -= dt;
        if (r.hold <= 0) { r.target = null; r.v = 0; }
      } else if (!r.drag) {
        r.v += (DRIFT - r.v) * Math.min(1, dt * 0.002);
        r.angle += r.v * dt;
      }
      if (ring.current) ring.current.style.transform = `translateZ(calc(var(--w) * -${R})) rotateY(${r.angle}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, R]);

  const go = (d: number) => {
    const r = s.current;
    r.target = (Math.round((r.target ?? r.angle) / STEP) + d) * STEP;
    r.hold = 4000;
  };
  const end = () => { s.current.drag = false; };

  return (
    <div ref={box} className="overflow-hidden py-10">
      <div
        className="flex h-[380px] cursor-grab touch-pan-y select-none items-center justify-center [--w:210px] [perspective:1300px] active:cursor-grabbing md:h-[540px] md:[--w:330px]"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          Object.assign(s.current, { drag: true, x: e.clientX, target: null, v: 0 });
        }}
        onPointerMove={(e) => {
          const r = s.current;
          if (!r.drag) return;
          const d = (e.clientX - r.x) * 0.22;
          r.x = e.clientX;
          r.angle += d;
          r.v = Math.max(-0.25, Math.min(0.25, d / 16));
        }}
        onPointerUp={end}
        onPointerCancel={end}
      >
        <div ref={ring} className="relative h-[calc(var(--w)*1.25)] w-[var(--w)] [transform-style:preserve-3d]">
          {photos.map(({ id, title, color, image }, i) => (
            <figure
              key={id}
              className={`absolute inset-0 overflow-hidden rounded-[2rem] border-[3px] border-ink [backface-visibility:hidden] ${colorMap[color].bg}`}
              style={{ transform: `rotateY(${i * STEP}deg) translateZ(calc(var(--w) * ${R}))` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- photos come from the admin's storage */}
              <img src={image} alt={title} draggable={false} className="pointer-events-none h-full w-full object-cover" />
              <figcaption className={`absolute bottom-4 left-4 right-4 truncate rounded-full border-[3px] border-ink px-4 py-1.5 font-display text-base font-bold md:text-xl ${colorMap[color].bg} ${color === "yellow" ? "text-ink" : "text-white"}`}>
                {title}
              </figcaption>
            </figure>
          ))}
          {!photos.length && placeholders.map(({ label, color, Icon, brand }, i) => (
            <figure
              key={label}
              className={`panel-grid absolute inset-0 flex flex-col justify-between rounded-[2rem] border-[3px] border-ink p-6 [backface-visibility:hidden] ${colorMap[color].bg} ${color === "yellow" ? "text-ink" : "text-white"}`}
              style={{ transform: `rotateY(${i * STEP}deg) translateZ(calc(var(--w) * ${R}))` }}
            >
              {brand && <Brand name={brand} mono className="mx-auto mt-[16%] h-[42%] w-[42%]" />}
              {Icon && <Icon className="mx-auto mt-[12%] h-1/2 w-1/2" />}
              <figcaption className="font-display text-xl font-bold md:text-3xl">{label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="mt-4 flex justify-center gap-4">
        <button aria-label="Previous" onClick={() => go(1)} className="btn-pop h-14 w-14 rounded-full bg-white text-xl font-bold text-ink">←</button>
        <button aria-label="Next" onClick={() => go(-1)} className="btn-pop h-14 w-14 rounded-full bg-white text-xl font-bold text-ink">→</button>
      </div>
    </div>
  );
}
