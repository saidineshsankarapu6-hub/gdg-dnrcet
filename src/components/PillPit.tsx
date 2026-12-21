"use client";

import { useEffect, useRef } from "react";
import Matter from "matter-js";
import { colorMap, type ColorKey } from "@/lib/colors";
import { useOnScreen } from "@/lib/useOnScreen";
import Brand, { type BrandKey } from "./Brand";
import GdgLogo from "./GdgLogo";

const pills: [string, ColorKey, BrandKey?][] = [
  ["Web", "blue", "chrome"], ["Android", "green", "android"], ["Google Cloud", "red", "cloud"], ["Gemini", "blue", "gemini"],
  ["Firebase", "yellow", "firebase"], ["Flutter", "blue", "flutter"], ["Kotlin", "green", "kotlin"], ["TensorFlow", "yellow", "tensorflow"],
  ["Design", "red", "figma"], ["Open Source", "green", "github"], ["Hackathons", "red"], ["Study Jams", "yellow"],
];

/** The logo's pills, with real weight: they drop in, pile up, and can be thrown around. */
export default function PillPit() {
  const box = useRef<HTMLDivElement>(null);
  const active = useOnScreen(box);
  const activeRef = useRef(false);

  useEffect(() => { activeRef.current = active; }, [active]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const { Bodies, Body, Composite, Constraint, Engine } = Matter;
    const nodes = Array.from(el.querySelectorAll<HTMLElement>("[data-pill]"));
    let raf = 0, started = false, width = 0;
    let engine = Engine.create();
    let bodies: Matter.Body[] = [];
    let grab: Matter.Constraint | null = null;

    const build = () => {
      const W = (width = el.clientWidth), H = el.clientHeight, T = 200;
      engine = Engine.create({ gravity: { x: 0, y: 1.1 } });
      const still = { isStatic: true };
      Composite.add(engine.world, [
        Bodies.rectangle(W / 2, H + T / 2, W * 3, T, still),
        Bodies.rectangle(-T / 2, H / 2 - 1000, T, H + 3000, still),
        Bodies.rectangle(W + T / 2, H / 2 - 1000, T, H + 3000, still),
      ]);
      bodies = nodes.map((n, i) => {
        const w = n.offsetWidth, h = n.offsetHeight;
        const x = w / 2 + 10 + ((i * 0.37) % 1) * Math.max(0, W - w - 20);
        const y = -80 - i * 95;
        const opts = { restitution: 0.35, friction: 0.35, density: 0.0015 };
        const b = Math.abs(w - h) < 4 ? Bodies.circle(x, y, w / 2, opts) : Bodies.rectangle(x, y, w, h, { ...opts, chamfer: { radius: h / 2 - 1 } });
        Body.setAngle(b, (((i * 7) % 5) - 2) * 0.22);
        return b;
      });
      Composite.add(engine.world, bodies);
    };

    const STEP = 1000 / 60;
    let prev = 0, debt = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(now - prev, 200);
      prev = now;
      if (!activeRef.current || !started) return;
      // fixed steps, as many as real time needs: same speed on slow and fast screens
      for (debt += dt; debt >= STEP; debt -= STEP) Engine.update(engine, STEP);
      bodies.forEach((b, i) => {
        const n = nodes[i];
        n.style.transform = `translate(${b.position.x - n.offsetWidth / 2}px, ${b.position.y - n.offsetHeight / 2}px) rotate(${b.angle}rad)`;
        n.style.opacity = "1";
      });
    };

    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left - el.clientLeft, y: e.clientY - r.top - el.clientTop };
    };
    const down = (e: PointerEvent) => {
      const i = nodes.findIndex((n) => n.contains(e.target as Node));
      if (i < 0 || !bodies[i]) return;
      const p = at(e), b = bodies[i];
      el.setPointerCapture(e.pointerId);
      grab = Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, length: 0, stiffness: 0.12, damping: 0.1 });
      Composite.add(engine.world, grab);
    };
    const move = (e: PointerEvent) => { if (grab) grab.pointA = at(e); };
    const up = () => { if (grab) Composite.remove(engine.world, grab); grab = null; };

    // start the drop once the box is properly in view
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !started) { build(); started = true; }
    }, { threshold: 0.35 });
    io.observe(el);
    const ro = new ResizeObserver(() => { if (started && el.clientWidth !== width) { up(); build(); } });
    ro.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <section className="container-page py-14">
      <div ref={box} className="relative h-[480px] touch-pan-y select-none overflow-hidden rounded-[2.5rem] border-[3px] border-ink bg-white/70 md:h-[540px]">
        <h2 className="p-7 text-5xl font-bold text-ink md:p-12 md:text-7xl">Explore our tech.</h2>
        <div data-pill className="absolute left-0 top-0 cursor-grab rounded-full opacity-0 active:cursor-grabbing">
          <GdgLogo size={130} className="pointer-events-none h-24 w-24 md:h-[130px] md:w-[130px]" />
        </div>
        {pills.map(([name, color, brand]) => (
          <div
            key={name}
            data-pill
            className={`absolute left-0 top-0 flex cursor-grab items-center gap-2 whitespace-nowrap md:gap-3 rounded-full border-[3px] border-ink px-5 py-2.5 font-display text-lg font-bold opacity-0 active:cursor-grabbing md:px-9 md:py-4 md:text-3xl ${colorMap[color].bg} ${color === "yellow" ? "text-ink" : "text-white"}`}
          >
            {brand && <Brand name={brand} mono className="h-5 w-5 md:h-8 md:w-8" />}
            {name}
          </div>
        ))}
      </div>
    </section>
  );
}
