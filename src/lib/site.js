// Shared public-site links used by the header menu, footer and pages.
import { t } from "./i18n";
export const INSTAGRAM_URL = "https://www.instagram.com/thenframe_/";
export const INSTAGRAM_HANDLE = "@thenframe_";
// The studio's WhatsApp number. For testing, set VITE_WHATSAPP_NUMBER (digits
// with country code, e.g. 60123456789) in .env.local; it is never committed.
export const STUDIO_WHATSAPP_NUMBER = "601133185988";
const WHATSAPP_NUMBER =
  String(import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "") ||
  STUDIO_WHATSAPP_NUMBER;
export const WHATSAPP_DISPLAY =
  WHATSAPP_NUMBER === STUDIO_WHATSAPP_NUMBER ? "+60 11-3318 5988" : `+${WHATSAPP_NUMBER}`;
export const whatsappLink = (text) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
// Opens a chat with a customer's own number (used by the admin booking page).
export function customerWhatsappLink(phone, text) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `6${digits}`; // Malaysian local number
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
export const WHATSAPP_URL = whatsappLink(
  "Hi ThenFrame, I would like to ask about wedding photography.",
);
export const SITE_LINKS = [
  ["Home", "#/"],
  ["Portfolio", "#/portfolio"],
  ["Packages", "#/packages"],
  ["Saved albums", "#/saved"],
  ["Heritage", "#/heritage"],
  ["Reviews", "#/reviews"],
  ["Our story", "#/#our-story"],
  ["Contact", "#/contact"],
];

export const SERVICE_OPTIONS = ["Photography", "Videography", "Combo Photo & Video"];
export const EVENT_OPTIONS = [
  "Wedding",
  "Engagement",
  "Pre/post wedding session",
  "Event",
  "Fashion",
  "Casual (just because)",
  "Production (Commercial work, Brand, etc.)",
  "Others",
];
export const HEARD_OPTIONS = [
  "Instagram / Instagram Ads",
  "TikTok",
  "Google search",
  "Friend referral",
  "Facebook",
  "Wedding fair",
  "Others",
];

// Public link to one portfolio album, shared in WhatsApp messages.
export function albumLink(id) {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/#/portfolio/${id}`;
}

// Builds the WhatsApp message sent from the contact form. `reference` is the
// saved enquiry's reference; `albums` are the chosen reference albums.
// US14 AC04: the message is written in the language the visitor chose.
export function enquiryMessage(form, reference = "", albums = [], choice = null) {
  const rm = (n) => `RM ${n.toLocaleString("en-MY")}`;
  return [
    t("Hi ThenFrame, I would like to make an enquiry."),
    reference ? `${t("Reference")}: ${reference}` : null,
    "",
    `${t("Name")}: ${form.name}`,
    `${t("Phone")}: ${form.phone}`,
    `${t("Email")}: ${form.email}`,
    `${t("Service")}: ${t(form.serviceType)}`,
    ...(choice?.packages.length ? [`${t("Package")}: ${choice.packages.join(", ")}`] : []),
    ...(choice?.addOns.length ? [`${t("Add-ons")}: ${choice.addOns.join(", ")}`] : []),
    ...(choice?.total != null
      ? [`${t("Estimated total")}: ${rm(choice.total)}${choice.deposit ? ` (${t("deposit")} ${rm(choice.deposit)})` : ""}`]
      : []),
    `${t("Event type")}: ${t(form.eventType)}`,
    `${t("Date of event")}: ${form.date}`,
    `${t("Venue")}: ${form.venue}`,
    `${t("How I heard about you")}: ${t(form.heard)}`,
    form.message ? `${t("Message")}: ${form.message}` : null,
    ...(albums.length
      ? ["", `${t("Albums I like")}:`, ...albums.map((a, i) => `${i + 1}. ${a.title}: ${albumLink(a.id)}`)]
      : []),
  ]
    .filter((line) => line !== null)
    .join("\n");
}
