// Customer reviews (US10) and admin review hiding (US11). Couples submit
// without an account; visitors only receive public reviews that are not
// hidden (row-level security). The admin reads all and can hide or unhide.
export const MAX_COMMENT = 500;
export const MAX_NAME = 60;

const required = (result) => {
  if (result.error) throw result.error;
  return result.data;
};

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

// Inserts without reading the row back: a private review is not readable by
// the couple who wrote it.
export async function submitReview(client, form) {
  const values = reviewValues(form);
  required(await client.from("reviews").insert(values));
  return values;
}

export async function listPublicReviews(client) {
  return required(
    await client
      .from("reviews")
      .select("id, display_name, rating, comment, created_at")
      .eq("show_public", true)
      .eq("hidden", false)
      .order("created_at", { ascending: false }),
  );
}

export async function listAllReviews(client) {
  return required(
    await client
      .from("reviews")
      .select("id, display_name, rating, comment, show_public, hidden, created_at")
      .order("created_at", { ascending: false }),
  );
}

export async function setReviewHidden(client, id, hidden) {
  return required(
    await client.from("reviews").update({ hidden }).eq("id", id).select().single(),
  );
}

// Average to one decimal place and the number of reviews (US10 AC7).
export function reviewSummary(reviews) {
  const count = reviews.length;
  if (!count) return { count: 0, average: null };
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return { count, average: Math.round((total / count) * 10) / 10 };
}

// How a review shows in the admin list (US11 AC3).
export function reviewVisibility(review) {
  if (!review.show_public) return "Private";
  return review.hidden ? "Hidden" : "Public";
}

export function feedbackLink(origin = window.location.origin) {
  return `${origin}/#/review`;
}

// US11 AC1: the ready-made WhatsApp message for a couple.
export function feedbackMessage(name, link) {
  const first = String(name || "").trim().split(" ")[0] || "there";
  return `Hi ${first}, thank you for choosing ThenFrame! We would love to hear about your experience. You can leave a short review here: ${link}`;
}
