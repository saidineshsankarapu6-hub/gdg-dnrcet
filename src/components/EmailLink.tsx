"use client";

import type { ReactNode } from "react";
import { gmailUrl, openEmail } from "@/lib/email";

export default function EmailLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a href={gmailUrl()} target="_blank" rel="noreferrer" className={className} onClick={(e) => { e.preventDefault(); openEmail(); }}>
      {children}
    </a>
  );
}
