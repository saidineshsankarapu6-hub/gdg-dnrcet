import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { readEventsVersioned } from "@/lib/events";
import { canSave } from "@/lib/store";
import AdminTabs from "./AdminTabs";
import BadgeMaker from "@/components/BadgeMaker";
import EventsManager from "./EventsManager";
import TeamsManager from "./TeamsManager";
import GalleryManager from "./GalleryManager";
import { readGalleryVersioned } from "@/lib/gallery";
import { readTeamsVersioned } from "@/lib/teams";
import { logout } from "./actions";

export const metadata: Metadata = { title: "Admin" };

// everything here is drawn only after the sign-in check passes
async function Dashboard() {
  await requireAdmin();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Signed in as admin</p>
          <h1 className="mt-2 text-5xl font-bold text-ink md:text-6xl">Admin</h1>
        </div>
        <form action={logout}>
          <button type="submit" className="btn-pop rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink">Sign out</button>
        </form>
      </div>

      <AdminTabs
        events={<EventsManager {...await readEventsVersioned()} canSave={canSave()} />}
        team={<TeamsManager {...await readTeamsVersioned()} canSave={canSave()} />}
        gallery={<GalleryManager {...await readGalleryVersioned()} canSave={canSave()} />}
        badge={
          <section className="mt-8">
            <h2 className="text-3xl font-bold text-ink">Member Badge</h2>
            <BadgeMaker embedded />
          </section>
        }
      />
    </>
  );
}

export default function AdminPage() {
  return (
    <section className="container-page pb-14 pt-6 md:pb-20 md:pt-12">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-[2rem] bg-white/60" />}>
        <Dashboard />
      </Suspense>
    </section>
  );
}
