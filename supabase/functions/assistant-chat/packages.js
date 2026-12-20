// Copy of src/lib/packages.js for the assistant-chat Edge Function (each
// function is deployed on its own); a test keeps the two files identical.
// The studio's packages, add-ons and deposits, as published on the studio's
// package page (thenframecreative.com/#/packages, December 2026). Prices are
// a guide: the studio confirms the final price on WhatsApp.
export const PHOTO_PACKAGES = [
  {
    id: "akad",
    name: "Akad",
    price: 1200,
    deposit: 300,
    features: ["1 event, 1 day", "Around 100 teaser photos", "Up to 5 hours", "1 photographer"],
  },
  {
    id: "sanding",
    name: "Sanding",
    price: 1600,
    deposit: 300,
    features: ["1 event, 1 day", "Around 150 teaser photos", "Up to 7 hours", "1 photographer"],
  },
  {
    id: "akad-sanding",
    name: "Akad + Sanding",
    price: 2000,
    deposit: 300,
    features: ["2 events, 1 day", "Around 200 teaser photos", "Up to 10 hours", "1 photographer"],
  },
  {
    id: "deluxe",
    name: "ThenFrame Deluxe",
    price: 2800,
    featured: true,
    deposit: 600,
    features: ["2 events, 1 day", "Around 300 teaser photos", "Up to 10 hours", "2 photographers"],
  },
];

export const VIDEO_PACKAGES = [
  {
    id: "video-akad",
    name: "Akad Nikah",
    price: 1500,
    deposit: 300,
    features: ["Up to 5 hours", "3–5 minute film", "Free teaser", "Free outdoor session"],
  },
  {
    id: "video-akad-sanding",
    name: "Akad & Sanding",
    price: 1800,
    deposit: 300,
    features: ["8–9 hours", "3–5 minute film", "Free teaser", "Free outdoor session"],
  },
];

export const ADD_ONS = [
  { id: "album", name: "Album", price: 500 },
  { id: "extra-hour", name: "Extra hour of coverage", price: 250 },
  { id: "fast-editing", name: "Fast editing", price: 300 },
  { id: "assistant", name: "Assistant photographer", price: 800 },
];

// Which package lists a service shows. Before a service is chosen, both.
export function packageGroups(serviceType) {
  const photo = { key: "photoPackage", label: "Photography", list: PHOTO_PACKAGES };
  const video = { key: "videoPackage", label: "Videography", list: VIDEO_PACKAGES };
  if (serviceType === "Photography") return [photo];
  if (serviceType === "Videography") return [video];
  if (serviceType === "Combo Photo & Video") return [photo, video];
  return [photo, video];
}

// Ticking a package also chooses a matching service (Combo when both).
export function serviceFor(form) {
  if (form.photoPackage && form.videoPackage) return "Combo Photo & Video";
  if (form.serviceType === "Combo Photo & Video") return form.serviceType;
  if (form.photoPackage) return "Photography";
  if (form.videoPackage) return "Videography";
  return form.serviceType;
}

export const formatPrice = (amount) => `RM ${Number(amount).toLocaleString("en-MY")}`;

// The customer's choice as labels for the studio, plus the estimated total
// and deposit. Packages that do not belong to the chosen service are ignored.
export function packageChoice(form, addOnIds = []) {
  const packages = [];
  let total = 0;
  let deposit = 0;
  for (const group of packageGroups(form.serviceType)) {
    const pkg = group.list.find((p) => p.id === form[group.key]);
    if (!pkg) continue;
    packages.push(`${group.label}: ${pkg.name} (${formatPrice(pkg.price)})`);
    total += pkg.price;
    deposit += pkg.deposit;
  }
  const addOns = ADD_ONS.filter((a) => addOnIds.includes(a.id));
  total += addOns.reduce((sum, a) => sum + a.price, 0);
  return {
    packages,
    addOns: addOns.map((a) => `${a.name} (${formatPrice(a.price)})`),
    total: packages.length || addOns.length ? total : null,
    deposit,
  };
}

// Shown on each package card of the Packages page, after its own features.
export const PHOTO_EXTRAS = ["Photos ready in 1–6 weeks", "Softcopy via Google Photos"];
export const VIDEO_EXTRAS = ["Sent via Google Drive"];

export const TERMS = [
  {
    title: "Booking & deposit",
    points: [
      "Prices are as stated, and the event date(s) are confirmed once the deposit is received.",
      "Bookings are on a first-come, first-served basis.",
      "A non-refundable deposit of RM300 per event or service locks in the date(s).",
      "The deposit may be carried forward (subject to availability) or applied to a different type of shoot.",
    ],
  },
  {
    title: "Payment",
    points: ["The full balance is due 7 days before the event date.", "Payment can be made by bank transfer or as agreed."],
  },
  {
    title: "Wedding coverage",
    points: [
      "Photography and videography coverage is available in packages of 5, 7 or 10 hours.",
      "Add-ons are available for additional coverage on the same day.",
      "Coverage runs from preparation to the outdoor session.",
      "The main photographer or videographer focuses on the bride and groom. For more detailed moments, add a second shooter.",
    ],
  },
  {
    title: "Editing & delivery",
    points: [
      "All edited photos are delivered within 1–6 weeks after the event.",
      "All edits are completed in the editor’s style, as shown in the portfolio.",
      "Delivery is through an online gallery or another agreed method.",
      "The shared gallery link is valid for 3 months.",
    ],
  },
  {
    title: "Transportation",
    points: [
      "Transportation is free within Kota Bharu.",
      "For events outside Kota Bharu, transportation and accommodation (if needed) are added to the total price.",
    ],
  },
  {
    title: "Usage of media",
    points: ["Photos and videos from the event may be shared by the studio for promotion, unless agreed otherwise."],
  },
];
