"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { IconBadge, IconCalendar, IconImage, IconUsers } from "@/components/Icons";

const TABS = [
  { id: "events", label: "Events", on: "bg-google-red text-white", Icon: IconCalendar },
  { id: "team", label: "Team", on: "bg-google-blue text-white", Icon: IconUsers },
  { id: "gallery", label: "Gallery", on: "bg-google-yellow text-ink", Icon: IconImage },
  { id: "badge", label: "Member Badge", on: "bg-google-green text-white", Icon: IconBadge },
] as const;
type TabId = (typeof TABS)[number]["id"];

// the open tab lives in the address (#gallery), so a refresh stays on it
const subscribe = (cb: () => void) => {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
};
const readTab = (): TabId => TABS.find((t) => `#${t.id}` === location.hash)?.id ?? "events";

/** Events, Team, Gallery and Member Badge side by side: one section shows at a time. */
export default function AdminTabs(props: Record<TabId, ReactNode>) {
  const tab = useSyncExternalStore(subscribe, readTab, () => "events" as TabId);

  function pick(id: TabId) {
    history.replaceState(null, "", `#${id}`);
    dispatchEvent(new HashChangeEvent("hashchange"));
  }

  return (
    <>
      {/* sits just under the top bar while scrolling; 2 by 2 on phones, one row on computers */}
      <div className="sticky top-[5.25rem] z-40 mt-8 md:mt-10">
        <div role="tablist" aria-label="Admin sections" className="grid grid-cols-2 gap-1 rounded-[1.75rem] border-[3px] border-ink bg-white p-1 shadow-[0_4px_0_var(--color-ink)] md:grid-cols-4 md:gap-2 md:rounded-full md:p-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => pick(t.id)}
              className={`flex items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap md:gap-2.5 md:py-3.5 md:text-lg ${tab === t.id ? t.on : "text-ink hover:bg-surface-2"}`}
            >
              <t.Icon aria-hidden className="h-4 w-4 shrink-0 md:h-6 md:w-6" />
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {/* every section stays loaded (hidden ones keep any half-filled form) */}
      {TABS.map((t) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={tab !== t.id}>
          {props[t.id]}
        </div>
      ))}
    </>
  );
}
