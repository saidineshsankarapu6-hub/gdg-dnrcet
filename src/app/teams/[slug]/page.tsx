import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { colorMap, type ColorKey } from "@/lib/colors";
import { teams } from "@/lib/site";

const COLORS: ColorKey[] = ["blue", "red", "yellow", "green"];

export function generateStaticParams() {
  return teams.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/teams/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const team = teams.find((t) => t.slug === slug);
  return team ? { title: team.name, description: `${team.name} at GDG On Campus DNRCET.` } : {};
}

export default async function TeamPage({ params }: PageProps<"/teams/[slug]">) {
  const { slug } = await params;
  const index = teams.findIndex((t) => t.slug === slug);
  if (index < 0) notFound();
  const team = teams[index];
  const next = teams[(index + 1) % teams.length];

  return (
    <>
      <PageHeader title={team.name} color={team.color} />

      <section className="container-page py-14">
        <div className="flex flex-wrap justify-center gap-5 md:gap-7">
          {team.members.map((m, i) => {
            const color = COLORS[i % 4];
            return (
              <Reveal key={i} delay={i * 90} className="w-[calc(50%-0.625rem)] md:w-[17.5rem]">
                <article className="px-card h-full overflow-hidden rounded-[2rem] border-[3px] border-ink bg-white">
                  <div className={`relative flex aspect-square items-end justify-center overflow-hidden border-b-[3px] border-ink ${colorMap[color].bgTint}`}>
                    {m.photo ? (
                      <Image src={m.photo} alt={m.name} fill sizes="(min-width: 768px) 280px, 50vw" className="object-cover" />
                    ) : (
                      <svg viewBox="0 0 100 100" className={`w-[78%] ${colorMap[color].text}`} fill="currentColor" aria-hidden>
                        <circle cx="50" cy="40" r="20" />
                        <path d="M12 100c0-22 17-34 38-34s38 12 38 34Z" />
                      </svg>
                    )}
                  </div>
                  <div className="p-4 text-center md:p-5">
                    <h2 className="text-lg font-bold leading-tight text-ink md:text-2xl">{m.name}</h2>
                    <p className="mt-1 text-sm text-muted md:text-base">{m.role}</p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-16 flex flex-wrap justify-center gap-4">
          <Link href="/teams" className="btn-pop rounded-full bg-white px-8 py-4 font-semibold text-ink">← All teams</Link>
          <Link href={`/teams/${next.slug}`} className="btn-pop rounded-full bg-google-blue-dark px-8 py-4 font-semibold text-white">{next.name} →</Link>
        </div>
      </section>
    </>
  );
}
