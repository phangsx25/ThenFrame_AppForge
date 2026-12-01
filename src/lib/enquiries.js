// Booking enquiries (US05, US06). Guests submit through the submit_enquiry
// database function; only the studio admin can read or update enquiries.
export const ENQUIRY_STATUSES = ["new", "booked", "completed", "declined"];
export const STATUS_LABELS = {
  new: "New",
  booked: "Booked",
  completed: "Completed",
  declined: "Declined",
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
  if (!values.eventType) throw new Error("Choose your event type.");
  if (!values.date) throw new Error("Enter the date of your event.");
  if (!values.venue) throw new Error("Enter the venue.");
  if (!values.heard) throw new Error("Tell us how you heard about us.");
  if (values.message.length > 2000)
    throw new Error("Keep your message under 2000 characters.");
  return values;
}

// Saves the enquiry and returns its reference, e.g. "TF-0012".
export async function submitEnquiry(client, form, albumIds = []) {
  const v = enquiryValues(form);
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
    }),
  );
}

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
  }
  if (next === "completed") {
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
