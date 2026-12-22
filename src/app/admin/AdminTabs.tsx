"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const TABS = [
  { id: "events", label: "Events", on: "bg-google-red text-white" },
  { id: "team", label: "Team", on: "bg-google-blue text-white" },
  { id: "gallery", label: "Gallery", on: "bg-google-yellow text-ink" },
] as const;
type TabId = (typeof TABS)[number]["id"];

// the open tab lives in the address (#gallery), so a refresh stays on it
const subscribe = (cb: () => void) => {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
};
const readTab = (): TabId => TABS.find((t) => `#${t.id}` === location.hash)?.id ?? "events";

/** Events, Team and Gallery side by side: one section shows at a time. */
export default function AdminTabs(props: Record<TabId, ReactNode>) {
  const tab = useSyncExternalStore(subscribe, readTab, () => "events" as TabId);

  function pick(id: TabId) {
    history.replaceState(null, "", `#${id}`);
    dispatchEvent(new HashChangeEvent("hashchange"));
  }

  return (
    <>
      <div className="sticky top-[5.25rem] z-40 mt-10 md:top-24">
        <div role="tablist" aria-label="Admin sections" className="grid grid-cols-3 gap-1 rounded-full border-[3px] border-ink bg-white p-1 shadow-[0_4px_0_var(--color-ink)] md:inline-grid md:min-w-[28rem]">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => pick(t.id)}
              className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors md:text-base ${tab === t.id ? t.on : "text-ink hover:bg-surface-2"}`}
            >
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
