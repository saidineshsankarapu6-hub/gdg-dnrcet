import type { Metadata } from "next";
import BadgeMaker from "@/components/BadgeMaker";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Badge",
  description: "Make your own GDG On Campus DNRCET badge.",
};

export default function BadgePage() {
  return (
    <>
      <PageHeader title="Member badge" color="red" />
      <BadgeMaker />
    </>
  );
}
