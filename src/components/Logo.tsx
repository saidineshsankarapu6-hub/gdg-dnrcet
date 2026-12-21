import Link from "next/link";
import GdgLogo from "./GdgLogo";
import { site } from "@/lib/site";

export default function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3">
      <GdgLogo size={46} className="transition-transform duration-500 group-hover:rotate-[360deg]" />
      <span className="font-display leading-tight text-ink">
        <span className="block text-base font-bold tracking-tight">{site.chapter}</span>
        <span className="block text-xs font-semibold tracking-[0.18em] text-muted">{site.collegeShort}</span>
      </span>
    </Link>
  );
}
