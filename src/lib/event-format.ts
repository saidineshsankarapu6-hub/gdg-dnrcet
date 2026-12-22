import type { EventItem } from "./site";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2027-01-10" + "10:30" -> "10 Jan 2027 · 10:30 AM". Anything else is shown as written. */
export function formatWhen(e: Pick<EventItem, "date" | "time">) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e.date ?? "");
  if (!m) return e.date || "Date coming soon";
  let out = `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
  const t = /^(\d{2}):(\d{2})$/.exec(e.time ?? "");
  if (t) {
    const h = Number(t[1]);
    out += ` · ${h % 12 || 12}:${t[2]} ${h < 12 ? "AM" : "PM"}`;
  }
  return out;
}

const day = (e: EventItem) => (/^\d{4}-\d{2}-\d{2}$/.test(e.date) ? `${e.date} ${e.time ?? ""}` : "");

/** Upcoming: soonest first (undated last). Past: latest first. */
export function splitEvents(list: EventItem[]) {
  // plain comparison (not localeCompare, which puts symbols before digits)
  const cmp = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);
  const soonFirst = (a: EventItem, b: EventItem) => (!day(a) ? 1 : 0) - (!day(b) ? 1 : 0) || cmp(day(a), day(b));
  const upcoming = list.filter((e) => e.status === "upcoming").sort(soonFirst);
  const past = list.filter((e) => e.status === "past").sort((a, b) => cmp(day(b), day(a)));
  return { upcoming, past };
}
