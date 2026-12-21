import { colorMap } from "@/lib/colors";
import { whyJoin } from "@/lib/site";
import { IconRocket, IconSpark, IconTrophy, IconUsers } from "./Icons";

const icons = [IconSpark, IconUsers, IconRocket, IconTrophy];

/** Full-colour panels that pile up on each other while scrolling. */
export default function WhyStack() {
  return (
    <div className="container-page pb-10">
      {whyJoin.map((w, i) => {
        const Icon = icons[i];
        const c = colorMap[w.color];
        return (
          <div
            key={w.title}
            className={`panel-grid sticky mb-8 flex h-[58vh] min-h-[340px] flex-col justify-between overflow-hidden rounded-[2.5rem] border-[3px] border-ink p-7 md:p-12 ${c.bg} ${w.color === "yellow" ? "text-ink" : "text-white"}`}
            style={{ top: `calc(6rem + ${i * 16}px)` }}
          >
            <div className="ml-auto mt-6 -rotate-[30deg] md:mr-10 md:mt-12">
              <div className="extrude animate-bob flex h-24 w-44 items-center justify-center rounded-full bg-white md:h-40 md:w-72">
                <Icon className={`h-16 w-16 rotate-[30deg] md:h-32 md:w-32 ${c.text}`} />
              </div>
            </div>
            <h3 className="text-[clamp(2.75rem,11vw,8.5rem)] font-bold leading-none">{w.title}</h3>
          </div>
        );
      })}
    </div>
  );
}
