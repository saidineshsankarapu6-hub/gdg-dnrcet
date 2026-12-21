import type { Metadata } from "next";
import EventCard from "@/components/EventCard";
import SectionHeading from "@/components/SectionHeading";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { events } from "@/lib/site";

export const metadata: Metadata = {
  title: "Events",
  description: "Workshops, study jams, hackathons and meetups from GDG On Campus DNRCET.",
};

export default function EventsPage() {
  const upcoming = events.filter((e) => e.status === "upcoming");
  const past = events.filter((e) => e.status === "past");

  return (
    <>
      <PageHeader title="Events" color="red" />

      <section className="container-page py-16">
        {upcoming.length ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((e, i) => (
              <Reveal key={e.id} delay={i * 110} variant="up">
                <EventCard event={e} />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-line bg-surface-2 p-10 text-center text-muted">
            No upcoming events right now — check back soon!
          </p>
        )}
      </section>

      {past.length > 0 && (
        <section className="border-t border-line">
          <div className="container-page py-16">
            <SectionHeading center={false} title="Past events" />
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {past.map((e, i) => (
                <Reveal key={e.id} delay={i * 110} variant="up">
                  <EventCard event={e} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
