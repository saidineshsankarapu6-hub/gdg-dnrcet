"use client";

import type { ReactNode } from "react";
import { gmailUrl, openEmail } from "@/lib/email";

/** Opens an email to `to` (the chapter address when left out). */
export default function EmailLink({ to, className, title, children, ...aria }: { to?: string; className?: string; title?: string; "aria-label"?: string; children: ReactNode }) {
  return (
    <a href={gmailUrl("", "", to)} target="_blank" rel="noreferrer" className={className} title={title} {...aria} onClick={(e) => { e.preventDefault(); openEmail("", "", to); }}>
      {children}
    </a>
  );
}
