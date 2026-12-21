import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/ContactForm";
import EmailLink from "@/components/EmailLink";
import Reveal from "@/components/Reveal";
import { IconPin } from "@/components/Icons";
import { site, socialLinks } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with GDG On Campus DNRCET.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact us" color="green" />

      <section className="container-page py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          {/* info side */}
          <Reveal variant="left" className="space-y-5">
            <EmailLink
              className="flex items-start gap-4 rounded-2xl border border-line bg-white p-5 transition-all hover:-translate-y-0.5 hover:card-shadow-hover"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-tint text-google-blue-dark">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Email</p>
                <p className="text-sm text-muted">{site.email}</p>
              </div>
            </EmailLink>

            <div className="flex items-start gap-4 rounded-2xl border border-line bg-white p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-tint text-google-red">
                <IconPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Campus</p>
                <p className="text-sm text-muted">{site.college}</p>
                <p className="text-sm text-muted">{site.location}</p>
              </div>
            </div>

            {socialLinks.length > 0 && (
              <div className="rounded-2xl border border-line bg-surface-2 p-5">
                <p className="text-sm font-semibold text-ink">Follow along</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socialLinks.map(([name, href]) => (
                    <a key={name} href={href} target="_blank" rel="noreferrer"
                      className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-google-blue hover:text-google-blue-dark">
                      {name}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </Reveal>

          {/* form side */}
          <Reveal variant="right" delay={120}>
            <div id="message" className="scroll-mt-28"><ContactForm /></div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
