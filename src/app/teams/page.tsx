import type { Metadata } from "next";
import Link from "next/link";
import Brand from "@/components/Brand";
import GdgLogo from "@/components/GdgLogo";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import { colorMap } from "@/lib/colors";
import { getTeams } from "@/lib/teams";

export const metadata: Metadata = {
  title: "Team",
  description: "Meet the teams behind GDG On Campus DNRCET.",
};

export default async function TeamsPage() {
  const teams = await getTeams();
  return (
    <>
      <PageHeader title="Our team" color="blue" />

      <section className="container-page py-16">
        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {teams.map((t, i) => (
            <Reveal
              key={t.slug}
              delay={(i % 4) * 90}
              // when the last row holds two teams, centre them
              className={teams.length % 4 === 2 && i === teams.length - 2 ? "lg:col-start-2" : ""}
            >
              <Link href={`/teams/${t.slug}`} className="px-card flex h-full flex-col overflow-hidden rounded-[2rem] border-[3px] border-ink bg-white">
                <div className={`flex aspect-[4/3] items-center justify-center ${colorMap[t.color].bgTint}`}>
                  {t.logo === "gdg" ? <GdgLogo size={200} className="h-auto w-[46%]" /> : <Brand name={t.logo} className="w-[36%]" />}
                </div>
                <div className="flex flex-1 items-center justify-between gap-2 border-t-[3px] border-ink p-4 md:p-5">
                  <div>
                    <h2 className="text-base font-bold leading-tight text-ink md:text-xl">{t.name}</h2>
                    <p className="mt-1 text-sm text-muted">{t.members.length} {t.members.length === 1 ? "member" : "members"}</p>
                  </div>
                  <span className="text-2xl font-bold" aria-hidden>→</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-20 flex flex-col items-center gap-7 text-center">
          <h2 className="text-3xl font-bold text-ink md:text-5xl">Want to lead a track?</h2>
          <Link href="/contactus#message" className="btn-pop rounded-full bg-google-blue-dark px-9 py-4 font-semibold text-white">Get in touch</Link>
        </div>
      </section>
    </>
  );
}
