import { cacheLife, cacheTag } from "next/cache";
import { events as starterEvents, type EventItem } from "./site";
import { readJson } from "./store";

export const EVENTS_TAG = "events";
export const EVENTS_FILE = "events.json";

/** All events, as the admin last saved them (or the starter list before the first save). */
export async function getEvents(): Promise<EventItem[]> {
  "use cache";
  cacheTag(EVENTS_TAG); // the admin's save refreshes this straight away
  cacheLife("hours");
  return (await readJson<EventItem[]>(EVENTS_FILE)) ?? starterEvents;
}
