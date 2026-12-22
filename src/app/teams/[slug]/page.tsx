import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import EmailLink from "@/components/EmailLink";
import { IconLinkedin, IconMail } from "@/components/Icons";
import Reveal from "@/components/Reveal";
import { colorMap, type ColorKey } from "@/lib/colors";
import { getTeamPage, getTeams } from "@/lib/teams";

const COLORS: ColorKey[] = ["blue", "red", "yellow", "green"];

export async function generateStaticParams() {
  return (await getTeams()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/teams/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const team = (await getTeams()).find((t) => t.slug === slug);
  return team ? { title: team.name, description: `${team.name} at GDG On Campus DNRCET.` } : {};
}

export default function TeamPage({ params }: PageProps<"/teams/[slug]">) {
  // teams added from the admin page after the last deploy are looked up per visit
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <TeamBody params={params} />
    </Suspense>
  );
}

async function TeamBody({ params }: Pick<PageProps<"/teams/[slug]">, "params">) {
  const found = await getTeamPage((await params).slug);
  if (!found) notFound();
  const { team, next } = found;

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
                      // eslint-disable-next-line @next/next/no-img-element -- photos come from the admin page
                      <img src={m.photo} alt={m.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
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
                    {(m.linkedin || m.email) && (
                      <div className="mt-3 flex justify-center gap-2">
                        {m.linkedin && (
                          <a href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn`} title="LinkedIn"
                            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-white text-[#0a66c2] transition-transform hover:-translate-y-0.5 hover:bg-blue-tint">
                            <IconLinkedin className="h-[1.05rem] w-[1.05rem]" />
                          </a>
                        )}
                        {m.email && (
                          <EmailLink to={m.email} aria-label={`Email ${m.name}`} title={m.email}
                            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-white text-google-red transition-transform hover:-translate-y-0.5 hover:bg-red-tint">
                            <IconMail className="h-5 w-5" />
                          </EmailLink>
                        )}
                      </div>
                    )}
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
