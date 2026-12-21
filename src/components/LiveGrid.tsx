"use client";

import { useEffect, useRef } from "react";

const CELL = 25; // same pitch as the background grid
const COLORS = ["66,133,244", "234,67,53", "251,188,4", "52,168,83"];
type Cell = { x: number; y: number; c: string; born: number; life: number; max: number };

/** Lights up squares of the background grid under the pointer, on click, and at random. */
export default function LiveGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const cells = new Map<string, Cell>();
    let raf = 0;
    let last = "";
    let step = 0;

    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    const draw = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cells.forEach((c, k) => {
        const t = (now - c.born) / c.life;
        if (t >= 1) { cells.delete(k); return; }
        if (t < 0) return;
        const a = c.max * (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85);
        ctx.fillStyle = `rgba(${c.c},${a})`;
        ctx.fillRect(c.x * CELL + 1, c.y * CELL + 1, CELL - 1, CELL - 1);
      });
      raf = cells.size ? requestAnimationFrame(draw) : 0;
    };
    const light = (x: number, y: number, c: string, life: number, max: number, delay = 0) => {
      cells.set(`${x},${y}`, { x, y, c, born: performance.now() + delay, life, max });
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const move = (e: PointerEvent) => {
      const x = Math.floor(e.clientX / CELL), y = Math.floor(e.clientY / CELL);
      if (`${x},${y}` === last) return;
      last = `${x},${y}`;
      const c = COLORS[Math.floor(step++ / 5) % 4];
      light(x, y, c, 1100, 0.75);
      if (step % 2) light(x + (Math.random() < 0.5 ? 1 : -1), y + (Math.random() < 0.5 ? 1 : -1), c, 800, 0.3);
    };
    const down = (e: PointerEvent) => {
      const cx = Math.floor(e.clientX / CELL), cy = Math.floor(e.clientY / CELL);
      for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) {
        const d = Math.round(Math.hypot(x, y));
        if (d <= 6) light(cx + x, cy + y, COLORS[d % 4], 600, 0.6 - d * 0.07, d * 55);
      }
    };
    const ambient = setInterval(() => {
      if (document.hidden) return;
      light(Math.floor((Math.random() * innerWidth) / CELL), Math.floor((Math.random() * innerHeight) / CELL),
        COLORS[Math.floor(Math.random() * 4)], 2600, 0.4);
    }, 450);

    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down, { passive: true });
    return () => {
      clearInterval(ambient);
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[-1]" aria-hidden />;
}
