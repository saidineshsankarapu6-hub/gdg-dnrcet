"use client";

import { useRef, useState } from "react";
import { colorMap, type ColorKey } from "@/lib/colors";
import BadgeCanvas, { type Badge } from "./BadgeCanvas";
import HangingBadge from "./HangingBadge";

const COLORS: ColorKey[] = ["blue", "red", "yellow", "green"];
const input = "w-full rounded-2xl border-2 border-ink bg-white px-5 py-4 text-lg text-ink outline-none placeholder:text-muted focus:ring-4 focus:ring-google-blue/30";

export default function BadgeMaker() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [badge, setBadge] = useState<Badge>({ name: "", branch: "", color: "blue", photo: null });
  const [error, setError] = useState("");
  const set = (b: Partial<Badge>) => setBadge((old) => ({ ...old, ...b }));

  async function pickPhoto(file?: File) {
    if (!file) return;
    try {
      set({ photo: await createImageBitmap(file) });
      setError("");
    } catch {
      setError("That photo didn't open. Try a JPG or PNG.");
    }
  }

  function save() {
    canvas.current?.toBlob((blob) => {
      if (!blob) { setError("Couldn't make the picture. Please try again."); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gdg-dnrcet-badge.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, "image/png");
  }

  return (
    <section className="container-page grid items-center gap-12 pb-24 pt-10 lg:grid-cols-2">
      <HangingBadge>
        <BadgeCanvas badge={badge} canvasRef={canvas} />
      </HangingBadge>

      <div className="mx-auto w-full max-w-md space-y-5">
        <label className="block">
          <span className="mb-2 block font-display font-bold">Name</span>
          <input className={input} maxLength={26} autoComplete="name" placeholder="Your name" value={badge.name} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className="block">
          <span className="mb-2 block font-display font-bold">Branch</span>
          <input className={input} maxLength={22} placeholder="CSE" value={badge.branch} onChange={(e) => set({ branch: e.target.value })} />
        </label>
        <div className="flex gap-4 py-1" role="group" aria-label="Badge colour">
          {COLORS.map((c) => (
            <button key={c} aria-label={c} aria-pressed={badge.color === c} onClick={() => set({ color: c })}
              className={`h-14 flex-1 rounded-full border-ink transition-all ${colorMap[c].bg} ${badge.color === c ? "border-[5px]" : "border-2 opacity-60 hover:opacity-100"}`} />
          ))}
        </div>
        <div className="flex gap-3">
          <label className="btn-pop flex-1 cursor-pointer rounded-full bg-white py-4 text-center font-semibold focus-within:ring-4 focus-within:ring-google-blue/30">
            {badge.photo ? "Change photo" : "Add photo"}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
          </label>
          <button onClick={save} className="btn-pop flex-1 rounded-full bg-google-blue-dark py-4 font-semibold text-white">Download</button>
        </div>
        <p className={`text-center text-sm ${error ? "text-google-red" : "text-muted"}`} role="status">
          {error || "Your photo never leaves your device."}
        </p>
      </div>
    </section>
  );
}
