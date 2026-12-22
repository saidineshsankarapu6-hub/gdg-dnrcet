import type { Metadata } from "next";
import BadgeMaker from "@/components/BadgeMaker";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Member Badge",
  description: "Make your own GDG On Campus DNRCET member badge.",
};

export default function BadgePage() {
  return (
    <>
      <PageHeader title="Member badge" color="red" />
      <BadgeMaker />
    </>
  );
}
