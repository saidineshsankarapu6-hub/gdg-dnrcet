"use client";

import { useState } from "react";
import { colorMap, type ColorKey } from "@/lib/colors";
import BadgeCanvas, { renderBadge, type Badge } from "./BadgeCanvas";
import HangingBadge from "./HangingBadge";

const COLORS: ColorKey[] = ["blue", "red", "yellow", "green"];
const input = "w-full rounded-2xl border-2 border-ink bg-white px-5 py-4 text-lg text-ink outline-none placeholder:text-muted focus:ring-4 focus:ring-google-blue/30";

/** Opens a photo and shrinks it, so big camera pictures don't exhaust a phone's memory. */
async function openPhoto(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 900 / Math.min(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d", { willReadFrequently: true })!.drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** `embedded`: inside another page section (the admin page), so no page margins of its own. */
export default function BadgeMaker({ embedded = false }: { embedded?: boolean }) {
  const [badge, setBadge] = useState<Badge>({ name: "", branch: "", color: "blue", photo: null });
  const [error, setError] = useState("");
  const set = (b: Partial<Badge>) => setBadge((old) => ({ ...old, ...b }));

  async function pickPhoto(file?: File) {
    if (!file) return;
    try {
      set({ photo: await openPhoto(file) });
      setError("");
    } catch {
      setError("That photo didn't open. Try a JPG or PNG.");
    }
  }

  async function save() {
    try {
      const url = URL.createObjectURL(await renderBadge(badge));
      const a = document.createElement("a");
      a.href = url;
      a.download = "gdg-dnrcet-member-badge.png";
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setError("");
    } catch {
      setError("Couldn't make the picture. Please try again.");
    }
  }

  return (
    <section className={`grid items-center gap-8 lg:gap-12 lg:grid-cols-2 ${embedded ? "pt-8" : "container-page pb-24 pt-8 lg:pt-10"}`}>
      <HangingBadge>
        <BadgeCanvas badge={badge} />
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
        <div className="flex gap-4 py-1" role="group" aria-label="Member badge colour">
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
