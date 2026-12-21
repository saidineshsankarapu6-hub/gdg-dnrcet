"use client";

import { useState } from "react";
import { openEmail } from "@/lib/email";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    openEmail("Subscribe me", `Please add ${email} to the GDG DNRCET updates list.`);
    setDone(true);
    setEmail("");
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@dnrcet.org"
        className="w-full rounded-full border border-line bg-white px-5 py-3 text-sm text-ink outline-none transition-shadow focus:border-google-blue focus:ring-4 focus:ring-blue-tint"
      />
      <button
        type="submit"
        className="shrink-0 rounded-full bg-google-blue px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-google-blue-dark"
      >
        {done ? "Now press Send ✓" : "Subscribe"}
      </button>
    </form>
  );
}
