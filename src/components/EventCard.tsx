import Link from "next/link";
import { colorMap } from "@/lib/colors";
import { formatWhen } from "@/lib/event-format";
import Brand, { type BrandKey } from "./Brand";
import type { EventItem } from "@/lib/site";

const logos: Record<string, BrandKey> = { "web-workshop": "chrome", "cloud-study-jam": "cloud" };

/** An event as a tear-off ticket. */
export default function EventCard({ event }: { event: EventItem }) {
  const c = colorMap[event.color];
  return (
    <article className="group h-full drop-shadow-[0_10px_18px_rgba(32,33,36,0.16)] transition-transform duration-300 hover:-translate-y-2">
      <div className="ticket flex h-full flex-col rounded-[2rem] bg-white">
        {event.image ? (
          <div className={`h-48 overflow-hidden ${c.bg}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- photos come from the admin page */}
            <img src={event.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </div>
        ) : (
          <div className={`panel-grid flex h-48 items-center justify-center ${c.bg}`}>
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-[3px] border-ink bg-white">
              <Brand name={logos[event.id] ?? "calendar"} className="h-14 w-14" />
            </div>
          </div>
        )}
        <div className="flex flex-1 flex-col p-7">
          <h3 className="text-2xl font-bold text-ink">{event.title}</h3>
          <p className="mt-2 flex-1 text-muted">{formatWhen(event)}{event.venue && ` · ${event.venue}`}</p>
          {event.status === "upcoming" &&
            (event.link ? (
              <a href={event.link} target="_blank" rel="noopener noreferrer" className="btn-pop mt-6 rounded-full bg-white px-5 py-3 text-center text-sm font-semibold text-ink">
                Register ↗
              </a>
            ) : (
              <Link href="/contactus" className="btn-pop mt-6 rounded-full bg-white px-5 py-3 text-center text-sm font-semibold text-ink">
                I&apos;m interested
              </Link>
            ))}
        </div>
      </div>
    </article>
  );
}
