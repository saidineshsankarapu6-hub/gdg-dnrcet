import { site } from "./site";

export const gmailUrl = (subject = "", body = "", to = site.email) =>
  `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to, su: subject, body })}`;

/** Phones open their mail app; computers open Gmail, since many have no mail app set up. */
export function openEmail(subject = "", body = "", to = site.email) {
  if (matchMedia("(pointer: coarse)").matches) {
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  } else {
    window.open(gmailUrl(subject, body, to), "_blank", "noopener");
  }
}
