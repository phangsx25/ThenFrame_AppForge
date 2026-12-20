// Customer reviews (US10) and admin review hiding (US11). Couples submit
// without an account; visitors only receive public reviews that are not
// hidden (row-level security). The admin reads all and can hide or unhide.
export const MAX_COMMENT = 500;
export const MAX_NAME = 60;

const required = (result) => {
  if (result.error) throw result.error;
  return result.data;
};

// Every problem with the review form at once, so the couple can fix them all
// in one go (US10 AC6).
export function reviewErrors(form) {
  const name = String(form.displayName ?? "").trim();
  const rating = Number(form.rating) || 0;
  const comment = String(form.comment ?? "").trim();
  const errors = {};
  if (!name) errors.displayName = "Add the name to show with your review.";
  else if (name.length > MAX_NAME) errors.displayName = `Keep your name under ${MAX_NAME} characters.`;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Choose a rating from 1 to 5 stars.";
  if (!comment) errors.comment = "Write a short comment about your experience.";
  else if (comment.length > MAX_COMMENT) errors.comment = `Keep your comment to ${MAX_COMMENT} characters or fewer.`;
  return errors;
}

// Checks the review form and returns the row to insert (US10 AC1, AC2, AC6).
export function reviewValues(form) {
  const values = {
    display_name: String(form.displayName ?? "").trim(),
    rating: Number(form.rating) || 0,
    comment: String(form.comment ?? "").trim(),
    show_public: Boolean(form.showPublic),
  };
  if (!values.display_name) throw new Error("Add the name to show with your review.");
  if (values.display_name.length > MAX_NAME) throw new Error(`Keep your name under ${MAX_NAME} characters.`);
  if (!Number.isInteger(values.rating) || values.rating < 1 || values.rating > 5)
    throw new Error("Choose a rating from 1 to 5 stars.");
  if (!values.comment) throw new Error("Write a short comment about your experience.");
  if (values.comment.length > MAX_COMMENT)
    throw new Error(`Keep your comment to ${MAX_COMMENT} characters or fewer.`);
  return values;
}

export const LINK_DAYS = 30;

// US10 AC1: submitted through the database with the booking's personal link
// code; the link then stops working.
export async function submitReview(client, token, form) {
  const values = reviewValues(form);
  const { error } = await client.rpc("submit_review", {
    p_token: token,
    p_display_name: values.display_name,
    p_rating: values.rating,
    p_comment: values.comment,
    p_show_public: values.show_public,
  });
  if (error) throw error;
  return values;
}

// "valid", "used", "expired" or "invalid".
export async function feedbackLinkStatus(client, token) {
  if (!/^[0-9a-f-]{36}$/i.test(String(token || ""))) return "invalid";
  const { data, error } = await client.rpc("feedback_link_status", { p_token: token });
  if (error) throw error;
  return data || "invalid";
}

// US11 AC1: a new personal link for a booked or completed booking.
export async function createFeedbackLink(client, enquiryId) {
  const { data, error } = await client.rpc("admin_create_feedback_link", { p_enquiry: enquiryId });
  if (error) throw error;
  return data;
}

// What the admin sees next to the button.
export function feedbackState(enquiry, now = new Date()) {
  if (enquiry.feedback_used_at) return { key: "reviewed", label: "Reviewed" };
  if (!enquiry.feedback_sent_at) return { key: "none", label: "" };
  const expires = new Date(new Date(enquiry.feedback_sent_at).getTime() + LINK_DAYS * 864e5);
  if (expires <= now) return { key: "expired", label: "Link expired" };
  const day = expires.toLocaleDateString("en-MY", { day: "numeric", month: "short" });
  return { key: "sent", label: `Link sent · expires ${day}` };
}

export async function listPublicReviews(client) {
  return required(
    await client
      .from("reviews")
      .select("id, display_name, rating, comment, created_at, is_example")
      .eq("show_public", true)
      .eq("hidden", false)
      .order("is_example", { ascending: true })
      .order("created_at", { ascending: false }),
  );
}

const ADMIN_COLUMNS =
  "id, display_name, rating, comment, show_public, hidden, is_example, created_at, enquiry:enquiries(reference)";

export async function listAllReviews(client) {
  return required(
    await client
      .from("reviews")
      .select(ADMIN_COLUMNS)
      .order("created_at", { ascending: false }),
  );
}

export async function setReviewHidden(client, id, hidden) {
  return required(
    await client
      .from("reviews")
      .update({ hidden })
      .eq("id", id)
      .select(ADMIN_COLUMNS)
      .single(),
  );
}

// Average to one decimal place and the number of reviews (US10 AC7).
// Example reviews are left out.
export function reviewSummary(reviews) {
  const real = reviews.filter((r) => !r.is_example);
  const count = real.length;
  if (!count) return { count: 0, average: null };
  const total = real.reduce((sum, r) => sum + r.rating, 0);
  return { count, average: Math.round((total / count) * 10) / 10 };
}

// How a review shows in the admin list (US11 AC3).
export function reviewVisibility(review) {
  if (!review.show_public) return "Private";
  return review.hidden ? "Hidden" : "Public";
}

export function feedbackLink(token, origin = window.location.origin) {
  return `${origin}/#/review/${token}`;
}

// US11 AC1: the ready-made WhatsApp message for a couple.
export function feedbackMessage(name, link) {
  const first = String(name || "").trim().split(" ")[0] || "there";
  return `Hi ${first}, thank you for choosing ThenFrame! We would love to hear about your experience. You can leave a short review here: ${link}`;
}
