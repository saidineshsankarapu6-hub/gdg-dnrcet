// Optional contact details for a team member, checked before they are saved.

/** A LinkedIn address, made into a full https link. "" when empty, null when it is not a LinkedIn link. */
export function cleanLinkedin(value: unknown): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (raw.length > 200) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const host = url.hostname.toLowerCase();
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (host !== "linkedin.com" && !host.endsWith(".linkedin.com")) return null;
    if (url.pathname.length < 2) return null; // just linkedin.com is not a profile
    url.protocol = "https:";
    return url.toString();
  } catch {
    return null;
  }
}

/** An email address in lower case. "" when empty, null when it does not look like an email. */
export function cleanEmail(value: unknown): string | null {
  const raw = String(value ?? "").trim().replace(/^mailto:/i, "");
  if (!raw) return "";
  return raw.length <= 100 && /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[a-z]{2,}$/i.test(raw) ? raw.toLowerCase() : null;
}
