import Link from "next/link";
import Brand from "@/components/Brand";
import BadgeTeaser from "@/components/BadgeTeaser";
import EventCard from "@/components/EventCard";
import Faq from "@/components/Faq";
import GdgLogo from "@/components/GdgLogo";
import Hero3D from "@/components/Hero3D";
import { trackArt } from "@/components/TrackArt";
import TrackQuiz from "@/components/TrackQuiz";
import WhyStack from "@/components/WhyStack";
import Journey3D from "@/components/Journey3D";
import PillPit from "@/components/PillPit";
import Newsletter from "@/components/Newsletter";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import Tilt from "@/components/Tilt";
import { colorMap } from "@/lib/colors";
import { events, tracks } from "@/lib/site";

export default function Home() {
  const upcoming = events.filter((e) => e.status === "upcoming").slice(0, 3);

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
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {upcoming.map((e, i) => (
            <Reveal key={e.id} delay={i * 110}><EventCard event={e} /></Reveal>
          ))}
        </div>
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

      {/* sign up */}
      <section className="container-page pb-24 pt-8">
        <Reveal variant="scale">
          <div className="grid-night relative overflow-hidden rounded-[2.5rem] px-6 py-16 text-center md:py-28">
            {/* oversized logo pills in the corners */}
            <span className="extrude animate-float-slow absolute -left-24 top-10 h-24 w-64 rounded-full bg-google-red max-lg:hidden" aria-hidden />
            <span className="extrude animate-float-slower absolute -bottom-2 -left-16 h-24 w-64 rounded-full bg-google-blue max-lg:hidden" aria-hidden />
            <span className="extrude animate-float-slower absolute -right-24 top-6 h-24 w-64 rounded-full bg-google-green max-lg:hidden" aria-hidden />
            <span className="extrude animate-float-slow absolute -bottom-4 -right-16 h-24 w-64 rounded-full bg-google-yellow max-lg:hidden" aria-hidden />
            <GdgLogo size={110} className="animate-bob mx-auto" />
            <h2 className="mb-10 mt-6 text-4xl font-bold text-white md:text-7xl">Stay in the loop</h2>
            <Newsletter />
          </div>
        </Reveal>
      </section>
    </>
  );
}
