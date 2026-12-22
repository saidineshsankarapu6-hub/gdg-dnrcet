import Link from "next/link";
import EmailLink from "./EmailLink";
import Logo from "./Logo";
import { navLinks, site, socialLinks } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-white/80">
      <div className="gdg-bar h-1 w-full" />
      <div className="container-page flex flex-col gap-8 py-10 lg:flex-row lg:items-center lg:justify-between">
        {/* brand */}
        <div>
          {/* the footer logo is the only way in to the admin sign-in */}
          <Logo href="/admin/login" />
          <p className="mt-4 text-sm text-muted">{site.college}, Bhimavaram</p>
          <EmailLink className="mt-1 inline-block text-sm font-medium text-google-blue-dark hover:underline">
            {site.email}
          </EmailLink>
        </div>

        <div className="space-y-4 lg:text-right">
          {/* quick links, side by side */}
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-7 gap-y-3 lg:justify-end">
              {navLinks.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="font-medium text-ink-soft transition-colors hover:text-google-blue-dark">{l.label}</Link>
                </li>
              ))}
              <li>
                <a href={site.joinUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-ink-soft transition-colors hover:text-google-blue-dark">Join us</a>
              </li>
            </ul>
          </nav>

          {/* social links show once they are filled in */}
          {socialLinks.length > 0 && (
            <ul className="flex flex-wrap gap-x-7 gap-y-3 lg:justify-end">
              {socialLinks.map(([name, href]) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noreferrer" className="text-sm text-muted transition-colors hover:text-ink">{name}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="container-page overflow-hidden text-center" aria-hidden>
        <p className="select-none whitespace-nowrap pt-4 font-display text-[min(23vw,17.5rem)] font-bold leading-[0.95] tracking-tighter">
          {site.collegeShort.split("").map((ch, i) => (
            <span key={i} className="big-letter" style={{ color: ["#4285f4", "#ea4335", "#fbbc04", "#34a853"][i % 4] }}>{ch}</span>
          ))}
        </p>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted sm:flex-row">
          <p>© {site.year} {site.chapter} · {site.collegeShort}. All rights reserved.</p>
          <p>Built by GDG {site.collegeShort} Team</p>
        </div>
      </div>
    </footer>
  );
}
