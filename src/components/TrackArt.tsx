/* Small looping illustrations for the track cards. White + ink on a coloured card. */
const INK = "#202124";
const cls = "h-full w-full";

function Web() {
  return (
    <svg viewBox="0 0 360 206" className={cls} aria-hidden>
      <rect x="28" y="20" width="312" height="180" rx="16" fill={INK} />
      <rect x="20" y="12" width="312" height="180" rx="16" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M20 42h312" stroke={INK} strokeWidth="3" />
      {["#ea4335", "#fbbc04", "#34a853"].map((c, i) => <circle key={c} cx={40 + i * 17} cy="27" r="5" fill={c} />)}
      <rect className="art-grow" x="40" y="60" width="130" height="16" rx="8" fill={INK} />
      <rect className="art-grow" style={{ animationDelay: ".25s" }} x="40" y="86" width="96" height="10" rx="5" fill="#c6dafc" />
      <rect className="art-grow" style={{ animationDelay: ".4s" }} x="40" y="104" width="112" height="10" rx="5" fill="#c6dafc" />
      <rect className="art-pop" style={{ animationDelay: ".6s" }} x="40" y="132" width="74" height="28" rx="14" fill="#4285f4" />
      <rect className="art-pop" style={{ animationDelay: ".8s" }} x="196" y="60" width="112" height="100" rx="12" fill="#fbbc04" />
      <circle className="art-pop" style={{ animationDelay: "1s" }} cx="252" cy="110" r="26" fill="#ea4335" />
    </svg>
  );
}

function Android() {
  const apps = ["#4285f4", "#ea4335", "#fbbc04", "#34a853", "#ea4335", "#4285f4", "#34a853", "#fbbc04", "#4285f4"];
  return (
    <svg viewBox="0 0 208 190" className={cls} aria-hidden>
      <rect x="52" y="16" width="120" height="172" rx="22" fill={INK} />
      <rect x="44" y="8" width="120" height="172" rx="22" fill="#fff" stroke={INK} strokeWidth="3" />
      <rect x="86" y="19" width="36" height="7" rx="3.5" fill={INK} />
      {apps.map((c, i) => (
        <rect key={i} className="art-pop" style={{ animationDelay: `${i * 0.12}s` }}
          x={59 + (i % 3) * 32} y={44 + Math.floor(i / 3) * 40} width="26" height="26" rx="8" fill={c} />
      ))}
    </svg>
  );
}

function Cloud() {
  const shape = "M58 104a34 34 0 0 1 8-67 46 46 0 0 1 86-4 36 36 0 0 1 2 71Z";
  return (
    <svg viewBox="0 0 210 190" className={cls} aria-hidden>
      {[62, 105, 148].map((x, i) => (
        <g key={x}>
          <path className="art-flow" d={`M${x} 104v48`} stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 12" />
          <rect x={x - 13} y="156" width="34" height="26" rx="7" fill={INK} />
          <rect x={x - 18} y="151" width="34" height="26" rx="7" fill={["#4285f4", "#fbbc04", "#34a853"][i]} stroke={INK} strokeWidth="3" />
        </g>
      ))}
      <g className="art-bob">
        <path d={shape} transform="translate(7 7)" fill={INK} />
        <path d={shape} fill="#fff" stroke={INK} strokeWidth="3" />
      </g>
    </svg>
  );
}

function AI() {
  const layers = [[50, 95, 140], [30, 73, 117, 160], [50, 95, 140], [95]];
  const x = (l: number) => 50 + l * 87;
  const fill = ["#4285f4", "#ea4335", "#34a853", "#fff"];
  return (
    <svg viewBox="0 0 360 190" className={cls} aria-hidden>
      {layers.slice(0, -1).flatMap((ys, l) => ys.flatMap((a, i) => layers[l + 1].map((b, j) => {
        const live = (i + j) % 2 === 0;
        return (
          <path key={`${l}${i}${j}`} className={live ? "art-flow" : ""} d={`M${x(l)} ${a}L${x(l + 1)} ${b}`} stroke={INK}
            strokeWidth="2.5" strokeOpacity={live ? 1 : 0.25} strokeDasharray={live ? "3 11" : undefined} strokeLinecap="round" />
        );
      })))}
      {layers.flatMap((ys, l) => ys.map((y, i) => (
        <circle key={`${l}-${i}`} className="art-pulse" style={{ animationDelay: `${l * 0.35}s` }}
          cx={x(l)} cy={y} r={l === 3 ? 24 : 14} fill={fill[l]} stroke={INK} strokeWidth="3" />
      )))}
    </svg>
  );
}

export const trackArt = { web: Web, android: Android, cloud: Cloud, ai: AI };
