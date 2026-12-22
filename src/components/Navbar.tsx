"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { navLinks, site } from "@/lib/site";

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3">
      <nav
        className={`nav-solid mx-auto flex h-16 max-w-[1180px] items-center justify-between rounded-full border-2 px-3 transition-all duration-300 md:px-4 ${
          scrolled || open ? "border-ink bg-white shadow-[0_5px_0_#202124]" : "border-transparent"
        }`}
      >
        <Logo />

        {/* desktop links */}
        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                isActive(l.href)
                  ? "bg-surface-2 text-ink"
                  : "text-muted hover:bg-surface-2 hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={site.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-google-blue-dark px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink"
          >
            Join us
          </a>
        </div>

        {/* mobile toggle */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-surface-2 lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <span className="relative block h-4 w-5">
            <span
              className={`absolute left-0 h-0.5 w-5 bg-ink transition-all ${
                open ? "top-2 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 top-2 h-0.5 w-5 bg-ink transition-all ${
                open ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 h-0.5 w-5 bg-ink transition-all ${
                open ? "top-2 -rotate-45" : "top-4"
              }`}
            />
          </span>
        </button>
      </nav>

      {/* mobile menu */}
      {open && (
        <div className="mt-3 rounded-3xl border-2 border-ink bg-white lg:hidden" onClick={() => setOpen(false)}>
          <div className="container-page flex flex-col gap-1 py-3">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive(l.href)
                    ? "bg-surface-2 text-ink"
                    : "text-muted hover:bg-surface-2"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2">
              <a
                href={site.joinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-full bg-google-blue px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Join us
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
