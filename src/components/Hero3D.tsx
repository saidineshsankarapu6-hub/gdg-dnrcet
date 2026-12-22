"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import GdgLogo from "./GdgLogo";
import { site } from "@/lib/site";
import { useOnScreen } from "@/lib/useOnScreen";
import { useWebgl } from "@/lib/useWebgl";

/* The flat logo shows while the 3D loads, or if WebGL isn't available */
function FlatLogo() {
  return (
    <div className="flex h-full items-center justify-center">
      <GdgLogo size={300} className="animate-bob h-auto w-[min(62%,300px)]" />
    </div>
  );
}

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false, loading: () => <FlatLogo /> });

export default function Hero3D() {
  const ref = useRef<HTMLElement>(null);
  const active = useOnScreen(ref);
  const webgl = useWebgl();

  return (
    <section ref={ref} className="container-page grid min-h-[calc(100vh-4.75rem)] items-center gap-4 py-8 lg:grid-cols-2 lg:py-0">
      <div className="order-2 text-center lg:order-1 lg:text-left">
        <p className="animate-rise text-sm font-bold uppercase tracking-[0.2em] text-google-blue-dark">
          {site.chapter} · {site.collegeShort}
        </p>
        <h1 className="animate-rise mt-5 text-[clamp(3.1rem,7vw,5.6rem)] font-bold leading-[1] text-ink [animation-delay:0.1s]">
          Learn. Build.
          <br />
          Grow <span className="gdg-text">together.</span>
        </h1>
        <div className="animate-rise mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start [animation-delay:0.2s]">
          <a
            href={site.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full btn-pop rounded-full bg-google-blue-dark px-9 py-4 text-center font-semibold text-white sm:w-auto"
          >
            Join us
          </a>
          <Link
            href="/events"
            className="w-full btn-pop rounded-full bg-white px-9 py-4 text-center font-semibold text-ink sm:w-auto"
          >
            Events →
          </Link>
        </div>
      </div>
      <div className="order-1 h-[360px] sm:h-[440px] lg:order-2 lg:h-[660px]">
        {webgl ? <HeroScene active={active} /> : <FlatLogo />}
      </div>
    </section>
  );
}
