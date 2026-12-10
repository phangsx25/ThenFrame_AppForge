// Shared public-site links used by the header menu, footer and pages.
export const INSTAGRAM_URL = "https://www.instagram.com/thenframe_/";
export const INSTAGRAM_HANDLE = "@thenframe_";
// The studio's WhatsApp number. For testing, set VITE_WHATSAPP_NUMBER (digits
// with country code, e.g. 60123456789) in .env.local; it is never committed.
export const STUDIO_WHATSAPP_NUMBER = "601133185988";
// TEMPORARY for Sprint 2 manual testing (10 Dec 2026): enquiries go to the
// tester's WhatsApp instead of the studio. Set back to null after testing.
const TEST_WHATSAPP_NUMBER = "60189796626";
const WHATSAPP_NUMBER =
  String(import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "") ||
  TEST_WHATSAPP_NUMBER ||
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
export function enquiryMessage(form, reference = "", albums = [], choice = null) {
  return [
    "Hi ThenFrame, I would like to make an enquiry.",
    reference ? `Reference: ${reference}` : null,
    "",
    `Name: ${form.name}`,
    `Phone: ${form.phone}`,
    `Email: ${form.email}`,
    `Service: ${form.serviceType}`,
    ...(choice?.packages.length ? [`Package: ${choice.packages.join(", ")}`] : []),
    ...(choice?.addOns.length ? [`Add-ons: ${choice.addOns.join(", ")}`] : []),
    ...(choice?.total != null
      ? [`Estimated total: RM ${choice.total.toLocaleString("en-MY")}${choice.deposit ? ` (deposit RM ${choice.deposit.toLocaleString("en-MY")})` : ""}`]
      : []),
    `Event type: ${form.eventType}`,
    `Date of event: ${form.date}`,
    `Venue: ${form.venue}`,
    `How I heard about you: ${form.heard}`,
    form.message ? `Message: ${form.message}` : null,
    ...(albums.length
      ? ["", "Albums I like:", ...albums.map((a, i) => `${i + 1}. ${a.title}: ${albumLink(a.id)}`)]
      : []),
  ]
    .filter((line) => line !== null)
    .join("\n");
}
