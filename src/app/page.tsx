import Link from "next/link";
import Brand from "@/components/Brand";
import BadgeTeaser from "@/components/BadgeTeaser";
import EventCard from "@/components/EventCard";
import Faq from "@/components/Faq";
import Hero3D from "@/components/Hero3D";
import { trackArt } from "@/components/TrackArt";
import TrackQuiz from "@/components/TrackQuiz";
import WhyStack from "@/components/WhyStack";
import Journey3D from "@/components/Journey3D";
import PillPit from "@/components/PillPit";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import Tilt from "@/components/Tilt";
import { colorMap } from "@/lib/colors";
import { tracks } from "@/lib/site";
import { getEvents } from "@/lib/events";
import { splitEvents } from "@/lib/event-format";

export default function Home() {
  return (
    <>
      <Hero3D />
      <PillPit />
      <Journey3D />

      {/* tracks */}
      <section className="container-page py-20">
        <Reveal><SectionHeading title="Our tracks" /></Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-5 md:gap-6">
          {tracks.map((t, i) => {
            const c = colorMap[t.color];
            const Art = trackArt[t.icon];
            const wide = i === 0 || i === 3;
            return (
              <Reveal key={t.title} variant={i % 2 ? "right" : "left"} className={wide ? "md:col-span-3" : "md:col-span-2"}>
                <Tilt>
                  <div className={`panel-grid flex h-[340px] flex-col overflow-hidden rounded-[2.5rem] border-[3px] border-ink p-7 md:h-[400px] ${c.bg} ${t.color === "yellow" ? "text-ink" : "text-white"}`}>
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-4xl font-bold md:text-5xl">{t.title}</h3>
                      <Brand name={t.brand} mono className="h-10 w-10 md:h-12 md:w-12" />
                    </div>
                    <div className="mt-6 min-h-0 flex-1"><Art /></div>
                  </div>
                </Tilt>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* quiz */}
      <section className="container-page py-20">
        <Reveal className="mb-12"><SectionHeading title="Find your track" /></Reveal>
        <TrackQuiz />
      </section>

      {/* why join */}
      <section className="pt-20">
        <Reveal className="mb-12"><SectionHeading title="Why join?" /></Reveal>
        <WhyStack />
      </section>

      {/* events */}
      <section className="container-page py-20">
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <SectionHeading center={false} title="Events" />
            <Link href="/events" className="text-sm font-semibold text-google-blue-dark hover:underline">View all →</Link>
          </div>
        </Reveal>
        <HomeEvents />
      </section>

      {/* badge */}
      <section className="container-page py-20">
        <Reveal variant="scale"><BadgeTeaser /></Reveal>
      </section>

      {/* faq */}
      <section className="container-page py-20">
        <Reveal><SectionHeading title="Questions?" /></Reveal>
        <Reveal delay={120} className="mt-10"><Faq /></Reveal>
      </section>
    </>
  );
}

/** The next three upcoming events, as saved from the admin page. */
async function HomeEvents() {
  const upcoming = splitEvents(await getEvents()).upcoming.slice(0, 3);
  if (!upcoming.length) {
    return <p className="mt-10 rounded-2xl border border-dashed border-line bg-surface-2 p-10 text-center text-muted">New events coming soon.</p>;
  }
  return (
    <div className="mt-10 grid gap-6 md:grid-cols-3">
      {upcoming.map((e, i) => (
        <Reveal key={e.id} delay={i * 110}><EventCard event={e} /></Reveal>
      ))}
    </div>
  );
}
