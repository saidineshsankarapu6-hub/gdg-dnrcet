// Maps a brand color key to a set of Tailwind classes.
// Keeps the four Google colors consistent across every component.

export type ColorKey = "blue" | "red" | "yellow" | "green";

type ClassSet = {
  text: string;
  bg: string;
  bgTint: string;
  border: string;
  ring: string;
  dot: string;
  hex: string;
};

export const colorMap: Record<ColorKey, ClassSet> = {
  blue: {
    text: "text-google-blue",
    bg: "bg-google-blue",
    bgTint: "bg-blue-tint",
    border: "border-google-blue",
    ring: "ring-google-blue/30",
    dot: "bg-google-blue",
    hex: "#4285f4",
  },
  red: {
    text: "text-google-red",
    bg: "bg-google-red",
    bgTint: "bg-red-tint",
    border: "border-google-red",
    ring: "ring-google-red/30",
    dot: "bg-google-red",
    hex: "#ea4335",
  },
  yellow: {
    text: "text-google-yellow",
    bg: "bg-google-yellow",
    bgTint: "bg-yellow-tint",
    border: "border-google-yellow",
    ring: "ring-google-yellow/30",
    dot: "bg-google-yellow",
    hex: "#fbbc04",
  },
  green: {
    text: "text-google-green",
    bg: "bg-google-green",
    bgTint: "bg-green-tint",
    border: "border-google-green",
    ring: "ring-google-green/30",
    dot: "bg-google-green",
    hex: "#34a853",
  },
};
