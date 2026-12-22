import Link from "next/link";
import BadgeCanvas, { type Badge } from "./BadgeCanvas";
import HangingBadge from "./HangingBadge";

const sample: Badge = { name: "Your Name", branch: "CSE", color: "blue" };

export default function BadgeTeaser() {
  return (
    <div className="panel-grid grid items-center gap-8 overflow-hidden rounded-[2.5rem] border-[3px] border-ink bg-google-yellow px-7 pb-10 md:grid-cols-2 md:px-14 md:pb-0">
      <div className="max-md:order-2 max-md:text-center">
        <h2 className="text-5xl font-bold leading-none text-ink md:text-7xl">Get your member badge.</h2>
        <Link href="/badge" className="btn-pop mt-8 inline-block rounded-full bg-white px-9 py-4 font-semibold text-ink">Make mine →</Link>
      </div>
      <div className="md:-mb-24">
        <HangingBadge><BadgeCanvas badge={sample} /></HangingBadge>
      </div>
    </div>
  );
}
