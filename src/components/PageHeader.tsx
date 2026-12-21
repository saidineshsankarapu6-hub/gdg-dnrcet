import { colorMap, type ColorKey } from "@/lib/colors";
import GdgLogo from "./GdgLogo";

/** Full-colour banner: each page gets its own Google colour. */
export default function PageHeader({ title, color }: { title: string; color: ColorKey }) {
  const words = title.split(" ");
  const long = words.some((w) => w.length > 8);
  return (
    <section className="container-page pt-8">
      <div className={`panel-grid relative flex min-h-[320px] items-end overflow-hidden rounded-[2.5rem] border-[3px] border-ink p-7 md:min-h-[400px] md:p-12 ${colorMap[color].bg} ${color === "yellow" ? "text-ink" : "text-white"}`}>
        <div className="absolute -right-16 -top-20 md:-right-10 md:-top-16">
          <GdgLogo size={480} className="animate-spin-slow h-auto w-[270px] md:w-[480px]" />
        </div>
        <h1 className={`relative font-bold leading-[0.95] md:max-w-[62%] ${long ? "text-[clamp(2.4rem,7.5vw,6rem)]" : "text-[clamp(3.25rem,10vw,7.75rem)]"}`}>
          <span className="sr-only">{title}</span>
          {words.map((word, w) => (
            <span key={w} aria-hidden>
              <span className="inline-block whitespace-nowrap">
                {word.split("").map((ch, i) => (
                  <span key={i} className="animate-rise inline-block" style={{ animationDelay: `${(w * 5 + i) * 45}ms` }}>{ch}</span>
                ))}
              </span>{" "}
            </span>
          ))}
        </h1>
      </div>
    </section>
  );
}
