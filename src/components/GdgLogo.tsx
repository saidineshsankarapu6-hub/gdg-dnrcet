import Image from "next/image";

/** The chapter's official GDG logo. */
export default function GdgLogo({ size = 44, className = "" }: { size?: number; className?: string }) {
  return (
    <Image src="/gdg-logo.png" alt="" width={size} height={size} loading="eager" className={`shrink-0 ${className}`} />
  );
}
