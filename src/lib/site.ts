import type { BrandKey } from "@/components/Brand";

// Central site config + mock content for GDG On Campus — DNRCET.
// Replace emails / social links / data with real values when ready.

export const site = {
  year: 2026, // shown in footer © — bump each year
  chapter: "GDG On Campus",
  college: "DNR College of Engineering & Technology",
  collegeShort: "DNRCET",
  location: "Balusumudi, Bhimavaram, Andhra Pradesh – 534201",
  // every "Join us" button opens the chapter page on GDG Community
  joinUrl: "https://gdg.community.dev/gdg-on-campus-dnr-college-of-engineering-technology-bhimavaram-india/",
  tagline: "A student-led developer community, powered by Google.",
  blurb: "Learn, build and grow with Google technologies — together.",
  // TODO: replace with the chapter's real handles/email
  email: "gdg.dnrcet@gmail.com",
  // Paste each full link here. A link stays hidden on the site while it is empty.
  socials: {
    Instagram: "",
    LinkedIn: "",
    WhatsApp: "",
    YouTube: "",
  },
  // Only college emails may register (used later for auth). Confirm the real domain.
  allowedEmailDomain: "dnrcet.org",
};

export const socialLinks = Object.entries(site.socials).filter(([, href]) => href);

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Events", href: "/events" },
  { label: "Team", href: "/teams" },
  { label: "Gallery", href: "/gallery" },
  { label: "Member Badge", href: "/badge" },
  { label: "Contact", href: "/contactus" },
];

export type Track = {
  title: string;
  color: "blue" | "red" | "yellow" | "green";
  icon: "web" | "android" | "cloud" | "ai";
  brand: BrandKey;
};

export const tracks: Track[] = [
  { title: "Web", color: "blue", icon: "web", brand: "chrome" },
  { title: "Android", color: "green", icon: "android", brand: "android" },
  { title: "Cloud", color: "red", icon: "cloud", brand: "cloud" },
  { title: "AI / ML", color: "yellow", icon: "ai", brand: "gemini" },
];

export type WhyCard = {
  title: string;
  color: "blue" | "red" | "yellow" | "green";
};

export const whyJoin: WhyCard[] = [
  { title: "Workshops", color: "blue" },
  { title: "Community", color: "red" },
  { title: "Skills", color: "yellow" },
  { title: "Hackathons", color: "green" },
];

export type EventItem = {
  id: string;
  title: string;
  date: string; // "2027-01-10", or text such as "Date coming soon"
  time?: string; // "10:30"
  venue?: string;
  status: "upcoming" | "past";
  color: "blue" | "red" | "yellow" | "green";
  image?: string; // photo address, added from the admin page
  link?: string; // registration page, e.g. on GDG Community
};

// Starter events, shown until the admin saves events from the admin page.
export const events: EventItem[] = [
  { id: "info-session", title: "Info Session", date: "Date coming soon", status: "upcoming", color: "blue" },
  { id: "web-workshop", title: "Web Workshop", date: "Date coming soon", status: "upcoming", color: "red" },
  { id: "cloud-study-jam", title: "Cloud Study Jam", date: "Date coming soon", status: "upcoming", color: "yellow" },
];

// A gallery photo, added from the admin page.
export type GalleryItem = {
  id: string;
  title: string; // short caption, e.g. "Web Workshop"
  color: "blue" | "red" | "yellow" | "green";
  image: string; // photo address
};

// To show a photo, put it in public/team/ and add photo: "/team/file.jpg".
export type Member = { name: string; role: string; photo?: string; linkedin?: string; email?: string };
export type Team = {
  slug: string; // page address: /teams/<slug>
  name: string;
  color: "blue" | "red" | "yellow" | "green";
  logo: BrandKey | "gdg";
  members: Member[];
};

// TODO: replace every "To be announced" with the real person. Add or remove lines freely.
export const teams: Team[] = [
  {
    slug: "faculty-coordinators", name: "Faculty Coordinators", color: "blue", logo: "faculty",
    members: [
      { name: "To be announced", role: "Coordinator" },
      { name: "To be announced", role: "Co-Coordinator" },
    ],
  },
  {
    slug: "chapter-leads", name: "Chapter Leads", color: "red", logo: "gdg",
    members: [
      { name: "To be announced", role: "Chapter Lead" },
      { name: "To be announced", role: "Co-Lead" },
    ],
  },
  {
    slug: "web", name: "Web Team", color: "green", logo: "chrome",
    members: [
      { name: "To be announced", role: "Web Lead" },
      { name: "To be announced", role: "Co-Lead" },
      { name: "To be announced", role: "Member" },
    ],
  },
  {
    slug: "android", name: "Android Team", color: "yellow", logo: "android",
    members: [
      { name: "To be announced", role: "Android Lead" },
      { name: "To be announced", role: "Co-Lead" },
      { name: "To be announced", role: "Member" },
    ],
  },
  {
    slug: "cloud", name: "Cloud Team", color: "blue", logo: "cloud",
    members: [
      { name: "To be announced", role: "Cloud Lead" },
      { name: "To be announced", role: "Co-Lead" },
      { name: "To be announced", role: "Member" },
    ],
  },
  {
    slug: "ai-ml", name: "AI / ML Team", color: "red", logo: "gemini",
    members: [
      { name: "To be announced", role: "AI / ML Lead" },
      { name: "To be announced", role: "Co-Lead" },
      { name: "To be announced", role: "Member" },
    ],
  },
  {
    slug: "design", name: "Design Team", color: "yellow", logo: "figma",
    members: [
      { name: "To be announced", role: "Design Lead" },
      { name: "To be announced", role: "Co-Lead" },
      { name: "To be announced", role: "Member" },
    ],
  },
  {
    slug: "events", name: "Events Team", color: "green", logo: "calendar",
    members: [
      { name: "To be announced", role: "Events Lead" },
      { name: "To be announced", role: "Co-Lead" },
      { name: "To be announced", role: "Member" },
    ],
  },
  {
    slug: "social-media", name: "Social Media Team", color: "blue", logo: "instagram",
    members: [
      { name: "To be announced", role: "Social Media Lead" },
      { name: "To be announced", role: "Co-Lead" },
      { name: "To be announced", role: "Member" },
    ],
  },
  {
    slug: "public-relations", name: "Public Relations Team", color: "red", logo: "megaphone",
    members: [
      { name: "To be announced", role: "Public Relations Lead" },
      { name: "To be announced", role: "Co-Lead" },
      { name: "To be announced", role: "Member" },
    ],
  },
];

export type Faq = { q: string; a: string };

export const faqs: Faq[] = [
  { q: "What is GDG On Campus?", a: "A student developer community supported by Google." },
  { q: "Who can join?", a: "Any DNRCET student, any branch, any year." },
  { q: "Do I need to code?", a: "No. Beginners are welcome." },
];
