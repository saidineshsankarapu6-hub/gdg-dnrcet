import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { navLinks, site } from "@/lib/site";
import { logout } from "./actions";

export const metadata: Metadata = { title: "Admin" };

const tools = [
  { label: "GDG Community page", note: "Events & members", href: site.joinUrl, color: "bg-google-blue" },
  { label: "Website code", note: "GitHub", href: "https://github.com/saidineshsankarapu6-hub/gdg-dnrcet", color: "bg-ink" },
  { label: "Hosting", note: "Vercel", href: "https://vercel.com/dashboard", color: "bg-google-green" },
];

// everything here is drawn only after the sign-in check passes
async function Dashboard() {
  const admin = await requireAdmin();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Signed in as {admin}</p>
          <h1 className="mt-2 text-5xl font-bold text-ink md:text-6xl">Admin</h1>
        </div>
        <form action={logout}>
          <button type="submit" className="btn-pop rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink">Sign out</button>
        </form>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {tools.map((t) => (
          <a key={t.label} href={t.href} target="_blank" rel="noopener noreferrer"
            className="group rounded-[1.75rem] border-[3px] border-ink bg-white p-6 shadow-[0_6px_0_var(--color-ink)] transition-transform hover:-translate-y-1">
            <span className={`mb-5 block h-3 w-14 rounded-full ${t.color}`} />
            <span className="block font-display text-xl font-bold text-ink">{t.label} ↗</span>
            <span className="mt-1 block text-sm text-muted">{t.note}</span>
          </a>
        ))}
      </div>

      <h2 className="mt-14 text-2xl font-bold text-ink">Website pages</h2>
      <div className="mt-5 flex flex-wrap gap-3">
        {navLinks.map((l) => (
          <Link key={l.href} href={l.href} className="rounded-full border-2 border-ink bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-blue-tint">{l.label}</Link>
        ))}
      </div>
    </>
  );
}

export default function AdminPage() {
  return (
    <section className="container-page py-14 md:py-20">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-[2rem] bg-white/60" />}>
        <Dashboard />
      </Suspense>
    </section>
  );
}
