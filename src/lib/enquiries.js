import { PHOTO_PACKAGES, VIDEO_PACKAGES, packageChoice } from "./packages";

// Booking enquiries (US05, US06). Guests submit through the submit_enquiry
// database function; only the studio admin can read or update enquiries.
export const ENQUIRY_STATUSES = ["new", "booked", "completed", "declined"];
export const STATUS_LABELS = {
  new: "New",
  booked: "Booked",
  completed: "Completed",
  declined: "Declined",
};
export const PAYMENT_LABELS = {
  unpaid: "Unpaid",
  deposit: "Deposit paid",
  paid: "Fully paid",
};
// Customers can tick every saved album; this cap only blocks abuse.
export const MAX_REFERENCE_ALBUMS = 20;

const required = (result) => {
  if (result.error) throw result.error;
  return result.data;
};

export function enquiryValues(form) {
  const text = (value) => String(value || "").trim();
  const values = {
    name: text(form.name),
    phone: text(form.phone),
    email: text(form.email).toLowerCase(),
    serviceType: text(form.serviceType),
    eventType: text(form.eventType),
    date: text(form.date),
    venue: text(form.venue),
    heard: text(form.heard),
    message: text(form.message),
  };
  if (!values.name) throw new Error("Enter your name.");
  if (values.phone.replace(/\D/g, "").length < 7)
    throw new Error("Enter a phone number with at least 7 digits.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email))
    throw new Error("Enter a valid email address.");
  if (!["Photography", "Videography", "Combo Photo & Video"].includes(values.serviceType))
    throw new Error("Choose the service you need.");
  if (!values.eventType) throw new Error("Choose your event type.");
  if (!values.date) throw new Error("Enter the date of your event.");
  if (!values.venue) throw new Error("Enter the venue.");
  if (!values.heard) throw new Error("Tell us how you heard about us.");
  if (values.message.length > 2000)
    throw new Error("Keep your message under 2000 characters.");
  return values;
}

// Saves the enquiry and returns its reference, e.g. "TF-0012".
export async function submitEnquiry(client, form, albumIds = [], addOnIds = []) {
  const v = enquiryValues(form);
  const choice = packageChoice(form, addOnIds);
  if (albumIds.length > MAX_REFERENCE_ALBUMS)
    throw new Error(`Choose at most ${MAX_REFERENCE_ALBUMS} reference albums.`);
  return required(
    await client.rpc("submit_enquiry", {
      p_name: v.name,
      p_phone: v.phone,
      p_email: v.email,
      p_event_type: v.eventType,
      p_event_dates: v.date,
      p_venue: v.venue,
      p_heard_from: v.heard,
      p_message: v.message,
      p_reference_albums: albumIds,
      p_service_type: v.serviceType,
      p_packages: choice.packages,
      p_add_ons: choice.addOns,
      p_estimated_total: choice.total,
    }),
  );
}

// Dates the studio has already booked (from today on), e.g. ["2027-02-20"].
// Customers cannot read enquiries, so the booked_dates database function
// returns only the dates. If it fails the form still works; the database
// refuses a booked date anyway.
export async function listBookedDates(client) {
  try {
    const { data, error } = await client.rpc("booked_dates");
    if (error) return [];
    return (data || []).map((row) => (typeof row === "string" ? row : row.day));
  } catch {
    return [];
  }
}

export const DATE_TAKEN_MESSAGE =
  "This date is already booked. Please choose another date.";

export async function listEnquiries(client) {
  return required(
    await client
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false }),
  );
}

// Moves an enquiry along new -> booked -> completed (or new -> declined).
export function statusChange(enquiry, next, details = {}) {
  const allowed = {
    new: ["booked", "declined"],
    booked: ["completed", "new"],
    declined: ["new"],
    completed: [],
  };
  if (!allowed[enquiry.status]?.includes(next))
    throw new Error(`An enquiry cannot move from ${STATUS_LABELS[enquiry.status]} to ${STATUS_LABELS[next]}.`);
  const patch = { status: next };
  if (next === "booked") {
    if (!details.shootDate) throw new Error("Choose the shoot date.");
    patch.shoot_date = details.shootDate;
    patch.booking_notes = String(details.notes || "").trim().slice(0, 1000);
    Object.assign(patch, paymentPatch(details));
  }
  if (next === "completed") {
    // A shoot is only done once it is paid in full: completed jobs never owe money.
    if (enquiry.payment_status !== "paid")
      throw new Error("Record the full payment before marking this booking as delivered.");
    const link = String(details.driveLink || "").trim();
    if (!/^https:\/\/\S+$/.test(link))
      throw new Error("Paste the Google Drive link (starting with https://).");
    patch.drive_link = link;
  }
  if (next === "new") {
    patch.shoot_date = null;
  }
  return patch;
}

export async function updateEnquiry(client, enquiry, next, details) {
  const patch = statusChange(enquiry, next, details);
  return required(
    await client
      .from("enquiries")
      .update(patch)
      .eq("id", enquiry.id)
      .select()
      .single(),
  );
}

// The customer's event date as "2027-03-12". New enquiries store it that way;
// older ones hold text such as "12 Mar 2027, 13 Mar 2027" (first date used).
export function requestedDate(enquiry) {
  const text = String(enquiry?.event_dates || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const parsed = new Date(text.split(",")[0].trim());
  if (Number.isNaN(parsed.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
}

// The studio's first WhatsApp message to a customer (Sprint 4): the studio
// contacts every customer itself, whether or not they sent their enquiry on
// WhatsApp, so the message repeats what they asked for.
export function studioReplyMessage(enquiry, formatDay = (day) => day) {
  const first = String(enquiry.name || "").trim().split(" ")[0] || "there";
  const day = requestedDate(enquiry);
  const lines = [
    `Hi ${first}, thank you for your enquiry ${enquiry.reference} with ThenFrame.`,
    "",
    "You asked about:",
    `- ${enquiry.event_type}${enquiry.service_type ? ` (${enquiry.service_type})` : ""}`,
    `- Date: ${day ? formatDay(day) : enquiry.event_dates}`,
    enquiry.venue ? `- Venue: ${enquiry.venue}` : "",
    ...(enquiry.packages || []).map((p) => `- ${p}`),
    enquiry.add_ons?.length ? `- Add-ons: ${enquiry.add_ons.join(", ")}` : "",
    enquiry.estimated_total != null ? `- Estimated total: ${formatRM(enquiry.estimated_total)}` : "",
  ].filter((line, i) => line !== "" || i === 1);
  return lines.join("\n");
}

// The payment status follows from the money: nothing received is unpaid,
// part of the total is "deposit paid", and the whole total is fully paid.
export function paymentStatusFor(total, received) {
  if (!received) return "unpaid";
  return total !== null && received >= total ? "paid" : "deposit";
}

const roundRM = (amount) => Math.round(amount * 100) / 100;

// Live view of the payment fields while the admin types (Sprint 4). Never
// throws: problems come back in `error` so the form can show them at once.
// details: { totalPrice, received, addPayment }. `received` is what was
// already saved; `addPayment` is the new money being recorded now.
export function paymentPreview(details = {}) {
  let error = "";
  const money = (value, label) => {
    const text = String(value ?? "").trim();
    if (!text) return null;
    const amount = Number(text);
    if (!Number.isFinite(amount) || amount < 0) {
      error ||= `Enter the ${label} as a number, e.g. 3500.`;
      return null;
    }
    return roundRM(amount);
  };
  const total = money(details.totalPrice, "total price");
  const already = roundRM(Number(details.received || 0));
  const add = money(details.addPayment, "payment") ?? 0;
  const received = roundRM(already + add);
  if (!error && add > 0 && total === null) error = "Enter the total price first.";
  if (!error && total !== null && received > total)
    error =
      add > 0
        ? `Only ${formatRM(Math.max(total - already, 0))} is left to pay. Check the amount.`
        : `The total price cannot be less than the ${formatRM(already)} already received.`;
  const safeReceived = error ? already : received;
  const remaining = total === null ? null : Math.max(roundRM(total - safeReceived), 0);
  return {
    total,
    received: safeReceived,
    remaining,
    status: paymentStatusFor(total, safeReceived),
    error,
  };
}

// Checks the payment fields typed by the admin and returns the columns to
// save. deposit_paid holds all money received so far, deposit and balance.
export function paymentPatch(details = {}) {
  const preview = paymentPreview(details);
  if (preview.error) throw new Error(preview.error);
  return {
    total_price: preview.total,
    deposit_paid: preview.received,
    payment_status: preview.status,
  };
}

// The deposit for the packages on an enquiry, from the studio's package list
// (RM300 per event or service; more for some packages). RM300 when unknown.
export function depositFor(enquiry) {
  const labels = enquiry?.packages || [];
  const deposit = [...PHOTO_PACKAGES, ...VIDEO_PACKAGES]
    .filter((pkg) => labels.some((label) => String(label).includes(`: ${pkg.name} (`)))
    .reduce((sum, pkg) => sum + pkg.deposit, 0);
  return deposit || 300;
}

// Money received so far and still to collect for one booking.
export function paymentSummary(enquiry) {
  const total = Number(enquiry.total_price ?? 0);
  const received =
    enquiry.payment_status === "paid"
      ? total
      : enquiry.payment_status === "deposit"
        ? Number(enquiry.deposit_paid || 0)
        : 0;
  return { total, received, balance: Math.max(total - received, 0) };
}

export function formatRM(amount) {
  return `RM ${Number(amount || 0).toLocaleString("en-MY", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export async function updatePayment(client, enquiry, details) {
  return required(
    await client
      .from("enquiries")
      .update(paymentPatch(details))
      .eq("id", enquiry.id)
      .select()
      .single(),
  );
}

// Other booked or completed enquiries on the same shoot date.
export function sameDateBookings(enquiries, enquiry, date = enquiry.shoot_date) {
  if (!date) return [];
  return enquiries.filter(
    (e) =>
      e.id !== enquiry.id &&
      ["booked", "completed"].includes(e.status) &&
      e.shoot_date === date,
  );
}
