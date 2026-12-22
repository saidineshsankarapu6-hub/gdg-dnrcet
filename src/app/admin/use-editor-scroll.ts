import { useEffect, useRef } from "react";

/**
 * Editors open in place of the row being edited. When one opens out of sight
 * (say, after a taller editor above it closed), bring it into view below the
 * sticky top bar and tabs.
 */
export function useEditorScroll<T extends HTMLElement>(openKey: string | null) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!openKey || !el) return;
    const top = el.getBoundingClientRect().top;
    const hidden = innerWidth < 768 ? 200 : 170; // height of the top bar and tabs
    if (top < hidden || top > innerHeight - 120) el.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [openKey]);
  return ref;
}
