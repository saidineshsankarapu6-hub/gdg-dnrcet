import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import GalleryRing from "@/components/GalleryRing";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Moments from GDG On Campus DNRCET events, workshops and meetups.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHeader title="Gallery" color="yellow" />

      <GalleryRing />
    </>
  );
}
