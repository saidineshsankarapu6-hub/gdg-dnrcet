import type { ReactNode } from "react";
import Tilt from "./Tilt";

/** A strap and clip above a badge, gently swinging. */
export default function HangingBadge({ children }: { children: ReactNode }) {
  return (
    <div className="sway mx-auto w-full max-w-[250px] md:max-w-[380px]">
      <div className="mx-auto h-14 w-9 md:h-24 border-x-[3px] border-ink bg-[linear-gradient(#4285f4_0_25%,#ea4335_25%_50%,#fbbc04_50%_75%,#34a853_75%)]" />
      <div className="relative z-10 mx-auto -mb-4 h-9 w-16 rounded-xl border-[3px] border-ink bg-white" />
      <Tilt max={16}>{children}</Tilt>
    </div>
  );
}
