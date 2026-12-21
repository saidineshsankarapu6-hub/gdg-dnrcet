"use client";

import { useState } from "react";
import { openEmail } from "@/lib/email";

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  function set(k: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    openEmail(form.subject, `${form.message}\n\n${form.name}\n${form.email}`);
    setSent(true);
  }

  const inputClass =
    "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-shadow placeholder:text-muted/70 focus:border-google-blue focus:ring-4 focus:ring-blue-tint";

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-green-tint p-10 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-google-green text-white">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
        </span>
        <h3 className="font-display text-lg font-semibold text-ink">Almost done!</h3>
        <p className="text-muted">Your email is ready. Press Send in the window that opened.</p>
        <button onClick={() => setSent(false)} className="btn-pop mt-3 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink">Back</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line bg-white p-6 card-shadow md:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Name</label>
          <input required value={form.name} onChange={set("name")} placeholder="Your name" className={inputClass} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Email</label>
          <input required type="email" value={form.email} onChange={set("email")} placeholder="you@dnrcet.org" className={inputClass} />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">Subject</label>
        <input required value={form.subject} onChange={set("subject")} placeholder="What's this about?" className={inputClass} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">Message</label>
        <textarea required rows={5} value={form.message} onChange={set("message")} placeholder="Tell us more…" className={inputClass + " resize-none"} />
      </div>
      <button
        type="submit"
        className="w-full rounded-full btn-pop bg-google-blue-dark px-6 py-3.5 font-semibold text-white"
      >
        Send message
      </button>
    </form>
  );
}
