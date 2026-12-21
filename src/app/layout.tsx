import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import ChunkWipe from "@/components/ChunkWipe";
import LiveGrid from "@/components/LiveGrid";
import Footer from "@/components/Footer";
import ScrollProgress from "@/components/ScrollProgress";
import { site } from "@/lib/site";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${site.chapter} · ${site.collegeShort}`,
    template: `%s · GDG ${site.collegeShort}`,
  },
  description: site.blurb,
  keywords: [
    "GDG",
    "Google Developer Groups",
    "GDG On Campus",
    "DNRCET",
    "Bhimavaram",
    "Web",
    "Android",
    "Cloud",
    "AI",
    "ML",
    "hackathon",
    "workshops",
  ],
  openGraph: {
    title: `${site.chapter} · ${site.collegeShort}`,
    description: site.blurb,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-surface text-ink">
        <LiveGrid />
        <ChunkWipe />
        <ScrollProgress />
        <Navbar />
        <main className="flex-1 overflow-x-clip">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
