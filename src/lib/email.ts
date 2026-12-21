import { site } from "./site";

export const gmailUrl = (subject = "", body = "") =>
  `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to: site.email, su: subject, body })}`;

/** Phones open their mail app; computers open Gmail, since many have no mail app set up. */
export function openEmail(subject = "", body = "") {
  if (matchMedia("(pointer: coarse)").matches) {
    location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  } else {
    window.open(gmailUrl(subject, body), "_blank", "noopener");
  }
}
