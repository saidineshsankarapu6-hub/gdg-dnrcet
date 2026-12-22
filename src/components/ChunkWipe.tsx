"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { colorMap } from "@/lib/colors";
import { teams } from "@/lib/site";

const COLORS: Record<string, string> = {
  "/": "#4285f4", "/events": "#ea4335", "/teams": "#4285f4", "/gallery": "#fbbc04", "/badge": "#ea4335", "/contactus": "#34a853",
};
const teamColor = (path: string) => {
  const team = teams.find((t) => path === `/teams/${t.slug}`);
  // teams added from the admin page use the Team page colour
  return team ? colorMap[team.color].hex : path.startsWith("/teams/") ? COLORS["/teams"] : undefined;
};
const COLS = 12, ROWS = 8;

/** When the page changes, big grid squares in its colour break away to show it. */
export default function ChunkWipe() {
  const path = usePathname();
  const [last, setLast] = useState(path);
  const [run, setRun] = useState(0);
  if (path !== last) {
    setLast(path);
    setRun(run + 1);
  }
  if (!run) return null;
  return (
    <div key={run} className="pointer-events-none fixed inset-0 z-[100] grid" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }} aria-hidden>
      {Array.from({ length: COLS * ROWS }, (_, i) => (
        <span key={i} className="chunk" style={{ background: COLORS[path] ?? teamColor(path) ?? COLORS["/"], animationDelay: `${(i % COLS) * 22 + ((i * 53) % 17) * 12}ms` }} />
      ))}
    </div>
  );
}
