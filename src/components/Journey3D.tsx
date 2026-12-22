"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import GdgLogo from "./GdgLogo";
import { site } from "@/lib/site";
import { useOnScreen } from "@/lib/useOnScreen";
import { useWebgl } from "@/lib/useWebgl";

const JourneyScene = dynamic(() => import("./three/JourneyScene"), { ssr: false });

// The section scrolls for two screens. Learn, Build, Grow and the join card sit at
// 0, 1/3, 2/3 and 1 of that, so three scrolls play the whole story.
const beats = [
  { range: [0, 0.2], n: "01", t: "Learn", d: "Workshops & study jams", c: "#4285f4" },
  { range: [0.2, 0.5], n: "02", t: "Build", d: "Real projects", c: "#ea4335" },
  { range: [0.5, 0.82], n: "03", t: "Grow", d: "A global network", c: "#fbbc04" },
];

// fade a caption in and out within its range
function fade(p: number, [a, b]: number[]) {
  const span = b - a;
  if (a === 0) {
    const out = b - span * 0.3;
    const o = p <= out ? 1 : Math.max(0, 1 - (p - out) / (b - out));
    return { opacity: o, transform: `translateY(${(1 - o) * -20}px)` };
  }
  const inEnd = a + span * 0.3;
  const outStart = b - span * 0.3;
  let o = 0;
  if (p >= a && p <= b) o = p < inEnd ? (p - a) / (inEnd - a) : p > outStart ? 1 - (p - outStart) / (b - outStart) : 1;
  return { opacity: o, transform: `translateY(${(1 - o) * 24}px)` };
}

export default function Journey3D() {
  const ref = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [p, setP] = useState(0);
  const active = useOnScreen(ref);
  const webgl = useWebgl();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      const y = Math.min(Math.max(-el.getBoundingClientRect().top, 0), total);
      const v = total > 0 ? y / total : 0;
      progress.current = v;
      setP(v);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const night = p > 0.5 && p < 0.8;
  const card = Math.min(1, Math.max(0, (p - 0.84) / 0.1));
  const stage = p < 0.2 ? 0 : p < 0.5 ? 1 : p < 0.82 ? 2 : 3;

  return (
    <section ref={ref} className="relative" style={{ height: "300vh" }} aria-label="Our journey">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className={`grid-night absolute inset-0 transition-opacity duration-700 ${night ? "opacity-100" : "opacity-0"}`} aria-hidden />
        {/* 3D */}
        <div className="absolute inset-0">{webgl && <JourneyScene active={active} progress={progress} />}</div>

        {/* captions */}
        <div className="pointer-events-none absolute inset-x-0 bottom-16 px-6 md:inset-y-0 md:right-auto md:flex md:w-1/2 md:items-center md:px-16 lg:px-24">
          <div className="relative h-44 w-full md:h-56">
            {beats.map((b) => (
              <div key={b.n} className="absolute inset-0 text-center md:text-left" style={fade(p, b.range)}>
                <div className="font-display text-7xl font-black leading-none md:text-8xl" style={{ color: b.c }}>
                  {b.n}
                </div>
                <h2 className={`mt-2 font-display text-5xl font-bold md:text-6xl ${night ? "text-white" : "text-ink"}`}>{b.t}</h2>
                <p className={`mt-3 text-base md:text-lg ${night ? "text-white/70" : "text-muted"}`}>{b.d}</p>
              </div>
            ))}
          </div>
        </div>

        {/* stage dots */}
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
          {["#4285f4", "#ea4335", "#fbbc04", "#34a853"].map((c, i) => (
            <span
              key={c}
              className="h-2 rounded-full transition-all duration-500"
              style={{ width: stage === i ? 28 : 8, background: stage === i ? c : night ? "rgba(255,255,255,.3)" : "rgba(32,33,36,.18)" }}
            />
          ))}
        </div>

        {/* final card */}
        <div
          className="absolute inset-x-5 bottom-14 md:inset-x-auto md:bottom-auto md:right-16 md:top-1/2 md:w-[22rem] md:-translate-y-1/2 lg:right-24"
          style={{ pointerEvents: card > 0.6 ? "auto" : "none" }}
        >
          <div
            className="overflow-hidden rounded-3xl border border-line bg-white p-7 card-shadow-hover"
            style={{ opacity: card, transform: `translateY(${(1 - card) * 30}px) scale(${0.96 + card * 0.04})` }}
          >
            <GdgLogo size={64} />
            <h3 className="mt-5 font-display text-3xl font-bold leading-tight text-ink">
              Join GDG
              <br />
              {site.collegeShort}
            </h3>
            <a href={site.joinUrl} target="_blank" rel="noopener noreferrer" className="mt-6 block btn-pop rounded-full bg-google-blue-dark px-6 py-3.5 text-center text-sm font-semibold text-white">
              Join us →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
