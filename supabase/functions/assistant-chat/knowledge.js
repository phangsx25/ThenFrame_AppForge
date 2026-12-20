// US09: what the ThenFrame Assistant may answer from. Anything outside this
// text and the package list is handed to the studio on WhatsApp.
//
// Studio answers added 21 Dec 2026 (task #107). The rest is drafted from the
// website and should still be checked by the studio.
import { ADD_ONS, PHOTO_EXTRAS, PHOTO_PACKAGES, TERMS, VIDEO_EXTRAS, VIDEO_PACKAGES } from "./packages.js";

export const STUDIO_FAQ = `
STUDIO
- ThenFrame is a Malay wedding photography and videography studio in Malaysia.
- Services: Photography, Videography, and Combo Photo & Video.
- Events covered: Akad Nikah, Sanding (reception), Akad + Sanding, Engagement, and pre/post wedding sessions.
- Contact: WhatsApp +60 11-3318 5988, Instagram @thenframe_. The studio replies on WhatsApp, usually within a day.

HOW TO BOOK
- Browse the Portfolio and tap the heart on albums you like (Saved albums).
- Open "Book your date" (Contact page), choose the service, package and add-ons, pick the event date,
  fill in your details and press "Send on WhatsApp". You get a reference number such as TF-0012.
- Dates that are already booked cannot be picked in the calendar.
- No account is needed.
- The date is confirmed once the deposit is paid.

BOOKING AND PAYMENT (answers from the studio)
- How far ahead to book: at least 6 months before the wedding.
- Paying the balance in instalments: yes, this is possible. Arrange the instalments with the studio on WhatsApp.
  The full balance must still be paid 7 days before the event date.
- Cancelling or postponing: yes, you can, but the deposit is non-refundable. When postponing, the deposit may be
  carried forward to the new date (subject to availability) or used for a different type of shoot.
- Changing the package after paying the deposit: it depends on the studio. Ask the studio on WhatsApp (handoff).

COVERAGE AND STYLE (answers from the studio)
- Requesting specific shots or a shot list: yes.
- Candid or posed photos: both.
- Family group photos: yes.

OTHER EVENTS
- Packages for other events (for example aqiqah, birthday, convocation): ask the studio on WhatsApp (handoff).

AFTER THE WEDDING
- Photos are ready in 1 to 6 weeks and delivered as a softcopy link. Videos are sent via Google Drive.
- After the shoot the studio may send a personal link to leave a review.

ALWAYS HAND OVER TO THE STUDIO: whether a specific date is free, discounts, custom quotes, travel outside
the usual area, payment problems, changes to an existing booking, and anything not written here.
`;

const rm = (n) => `RM${Number(n).toLocaleString("en-MY")}`;
const list = (packages) =>
  packages
    .map((p) => `- ${p.name}: ${rm(p.price)}${p.deposit ? `, deposit ${rm(p.deposit)}` : ""}. ${p.features.join("; ")}.`)
    .join("\n");

// The packages exactly as shown on the website's Packages page.
export const PACKAGE_INFO = [
  "PHOTOGRAPHY PACKAGES",
  list(PHOTO_PACKAGES),
  `Included: ${PHOTO_EXTRAS.join("; ")}.`,
  "",
  "VIDEOGRAPHY PACKAGES",
  list(VIDEO_PACKAGES),
  `Included: ${VIDEO_EXTRAS.join("; ")}.`,
  "",
  "ADD-ONS",
  ADD_ONS.map((a) => `- ${a.name}: ${rm(a.price)}`).join("\n"),
  "",
  "TERMS",
  TERMS.map((t) => `${t.title}:\n${t.points.map((p) => `- ${p}`).join("\n")}`).join("\n"),
  "",
  "All package prices exclude transport (transport is free within Kota Bharu; see Transportation above).",
  "Prices are a guide; the studio confirms the final price on WhatsApp.",
].join("\n");
