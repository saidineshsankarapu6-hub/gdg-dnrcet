"use client";

import { useState } from "react";
import { colorMap } from "@/lib/colors";
import { site, tracks } from "@/lib/site";
import Brand from "./Brand";
import { trackArt } from "./TrackArt";

// answers follow the order of `tracks`: Web, Android, Cloud, AI / ML
const questions = [
  { q: "Pick a platform", a: ["Browser", "Mobile", "Cloud", "AI"] },
  { q: "What would you build?", a: ["Websites", "Apps", "Infrastructure", "Smart tools"] },
  { q: "What matters most?", a: ["Design", "Reach", "Scale", "Data"] },
];

export default function TrackQuiz() {
  const [picks, setPicks] = useState<number[]>([]);
  const step = picks.length;
  const done = step === questions.length;
  // most-picked track wins; if all differ, the last answer decides
  const winner = done ? picks.reduce((best, p) => (picks.filter((x) => x === p).length >= picks.filter((x) => x === best).length ? p : best), picks[0]) : 0;
  const track = tracks[winner];
  const Art = trackArt[track.icon];

  return (
    <div className="overflow-hidden rounded-[2.5rem] border-[3px] border-ink bg-white" aria-live="polite">
      <div className="flex h-2.5 border-b-[3px] border-ink">
        {questions.map((q, i) => (
          <div key={q.q} className={`flex-1 origin-left transition-transform duration-500 ${["bg-google-blue", "bg-google-red", "bg-google-yellow"][i]} ${step > i ? "scale-x-100" : "scale-x-0"}`} />
        ))}
      </div>
      {done ? (
        <div className={`panel-grid grid min-h-[430px] items-center gap-8 p-7 md:grid-cols-2 md:p-12 ${colorMap[track.color].bg} ${track.color === "yellow" ? "text-ink" : "text-white"}`}>
          <div className="animate-rise">
            <p className="text-lg font-semibold">Your track is</p>
            <h3 className="mt-1 text-6xl font-bold md:text-8xl">{track.title}</h3>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={site.joinUrl} target="_blank" rel="noopener noreferrer" className="btn-pop rounded-full bg-white px-8 py-3.5 font-semibold text-ink">Join us</a>
              <button onClick={() => setPicks([])} className="btn-pop rounded-full bg-ink px-8 py-3.5 font-semibold text-white">Try again</button>
            </div>
          </div>
          <div className="animate-rise h-56 md:h-72 [animation-delay:0.15s]"><Art /></div>
        </div>
      ) : (
        <div key={step} className="animate-rise min-h-[430px] p-7 md:p-12">
          <h3 className="text-center text-3xl font-bold text-ink md:text-5xl">{questions[step].q}</h3>
          <div className="mt-8 grid grid-cols-2 gap-4 md:mt-12 md:grid-cols-4">
            {questions[step].a.map((a, i) => {
              const t = tracks[i];
              return (
                <button key={a} onClick={() => setPicks([...picks, i])} className={`btn-pop flex flex-col items-center gap-4 rounded-3xl px-3 py-7 md:py-10 ${colorMap[t.color].bgTint}`}>
                  <Brand name={t.brand} className="h-12 w-12 md:h-16 md:w-16" />
                  <span className="font-display font-bold text-ink md:text-lg">{a}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
