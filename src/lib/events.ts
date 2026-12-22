import { cacheLife, cacheTag } from "next/cache";
import { events as starterEvents, type EventItem } from "./site";
import { readJson, readVersioned } from "./store";

export const EVENTS_TAG = "events";
export const EVENTS_FILE = "events.json";

/** All events, as the admin last saved them (or the starter list before the first save). */
export async function getEvents(): Promise<EventItem[]> {
  "use cache";
  cacheTag(EVENTS_TAG); // the admin's save refreshes this straight away
  cacheLife("days"); // a save refreshes it at once; this is only a fallback
  return readEvents();
}

/** The saved events, read fresh (for the admin page and saves). */
export async function readEvents(): Promise<EventItem[]> {
  return (await readJson<EventItem[]>(EVENTS_FILE)) ?? starterEvents;
}

/** The saved events with their version, for the admin page. */
export async function readEventsVersioned() {
  const v = await readVersioned<EventItem[]>(EVENTS_FILE);
  return { events: v.data ?? starterEvents, version: v.version };
}
