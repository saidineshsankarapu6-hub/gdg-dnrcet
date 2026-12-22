import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import GalleryRing from "@/components/GalleryRing";
import Reveal from "@/components/Reveal";
import { colorMap } from "@/lib/colors";
import { getGallery } from "@/lib/gallery";
import type { GalleryItem } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Moments from GDG On Campus DNRCET events, workshops and meetups.",
};

const MIN_RING = 5; // with fewer photos the ring looks empty, so they are shown as cards
const IN_RING = 12; // the newest photos spin in the ring; the rest are shown below it

export default async function GalleryPage() {
  const photos = await getGallery();
  const ring = photos.length === 0 || photos.length >= MIN_RING;
  const cards = ring ? photos.slice(IN_RING) : photos;

  return (
    <>
      <PageHeader title="Gallery" color="yellow" />

      {ring && <GalleryRing photos={photos.slice(0, IN_RING)} />}

      {cards.length > 0 && (
        <section className={`container-page flex flex-wrap justify-center gap-6 pb-20 ${ring ? "" : "pt-16"}`}>
          {cards.map((g, i) => (
            <Reveal key={g.id} delay={(i % 3) * 110} variant="up" className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]">
              <PhotoCard photo={g} />
            </Reveal>
          ))}
        </section>
      )}
    </>
  );
}

function PhotoCard({ photo: g }: { photo: GalleryItem }) {
  return (
    <figure className={`relative aspect-[4/5] overflow-hidden rounded-[2rem] border-[3px] border-ink shadow-[0_6px_0_var(--color-ink)] ${colorMap[g.color].bg}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- photos come from the admin's storage */}
      <img src={g.image} alt={g.title} loading="lazy" className="h-full w-full object-cover" />
      <figcaption className={`absolute bottom-4 left-4 right-4 truncate rounded-full border-[3px] border-ink px-4 py-1.5 font-display text-lg font-bold ${colorMap[g.color].bg} ${g.color === "yellow" ? "text-ink" : "text-white"}`}>
        {g.title}
      </figcaption>
    </figure>
  );
}
