import Link from "next/link";
import EmailLink from "./EmailLink";
import Logo from "./Logo";
import { navLinks, site, socialLinks } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-white/80">
      <div className="gdg-bar h-1 w-full" />
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        {/* brand */}
        <div>
          <Logo />
          <p className="mt-4 text-sm text-muted">{site.college}, Bhimavaram</p>
          <EmailLink
            className="mt-1 inline-block text-sm font-medium text-google-blue-dark hover:underline"
          >
            {site.email}
          </EmailLink>
        </div>

        {/* quick links */}
        <div>
          <h4 className="text-sm font-semibold text-ink">Explore</h4>
          <ul className="mt-4 space-y-2.5">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-sm text-muted transition-colors hover:text-ink"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/contactus"
                className="text-sm text-muted transition-colors hover:text-ink"
              >
                Join us
              </Link>
            </li>
          </ul>
        </div>

        {/* social */}
        {socialLinks.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-ink">Follow us</h4>
            <ul className="mt-4 space-y-2.5">
              {socialLinks.map(([name, href]) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noreferrer" className="text-sm text-muted transition-colors hover:text-ink">{name}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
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
