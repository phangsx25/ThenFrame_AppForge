import { useEffect, useState } from "react";
import { Header } from "./Layout";
import { Footer, Notice } from "./UI";
import {
  MAX_COMMENT,
  MAX_NAME,
  listPublicReviews,
  reviewSummary,
  reviewValues,
  submitReview,
} from "../lib/reviews";

export function Stars({ rating, label = true }) {
  return (
    <span
      className="tf-stars"
      aria-label={label ? `${rating} out of 5 stars` : undefined}
      role={label ? "img" : undefined}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          aria-hidden="true"
          className={n <= Math.round(rating) ? "on" : ""}
        >
          ★
        </span>
      ))}
    </span>
  );
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// US10 AC7: public reviews, newest first, with the average and the count.
export function ReviewsSection({ client }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(Boolean(client));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!client) return;
    let alive = true;
    listPublicReviews(client)
      .then((rows) => alive && setReviews(rows))
      .catch(
        (e) => alive && setError(e.message || "Reviews could not be loaded."),
      )
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [client]);

  const { count, average } = reviewSummary(reviews);
  return (
    <section className="tf-reviews page-width" aria-labelledby="reviews-title">
      <div className="tf-pk-head">
        <span className="tf-eyebrow">Kind words</span>
        <h2 id="reviews-title">What our couples say</h2>
      </div>
      {loading ? (
        <p role="status" className="loading">
          Loading reviews…
        </p>
      ) : error ? (
        <Notice error>{error}</Notice>
      ) : !count ? (
        <p className="tf-reviews-empty">No reviews yet.</p>
      ) : (
        <>
          <p className="tf-reviews-summary">
            <strong>{average.toFixed(1)}</strong>
            <Stars rating={average} />
            <span>
              {count} {count === 1 ? "review" : "reviews"}
            </span>
          </p>
          <ul className="tf-reviews-list">
            {reviews.map((r) => (
              <li key={r.id}>
                <Stars rating={r.rating} />
                <p>“{r.comment}”</p>
                <small>
                  {r.display_name} · {formatDate(r.created_at)}
                </small>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

const EMPTY = { displayName: "", rating: 0, comment: "", showPublic: false };

// US10: the review form couples open from the studio's feedback link.
export function ReviewFormPage({ client, auth }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      reviewValues(form);
    } catch (e) {
      setError(e.message);
      return;
    }
    setBusy(true);
    try {
      setSent(await submitReview(client, form));
    } catch (e) {
      setError(e.message || "Your review could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header auth={auth} />
      <main id="main-content" className="tf-review-page page-width">
        {sent ? (
          <div className="tf-review-form tf-review-thanks" role="status">
            <h1>Thank you, {sent.display_name.split(" ")[0]}!</h1>
            <p>
              {sent.show_public
                ? "Your review is now on our website. It means a lot to us."
                : "Your review has been sent to the studio. It won't be shown on the website."}
            </p>
            <a className="tf-pill" href="#/reviews">
              Read reviews
            </a>
          </div>
        ) : (
          <form className="tf-review-form" onSubmit={submit} noValidate>
            <h1>Share your experience</h1>
            <p>
              Tell us how your session with ThenFrame went. No account needed.
            </p>
            <label className="tf-field">
              <span>Your name *</span>
              <input
                value={form.displayName}
                maxLength={MAX_NAME}
                onChange={(e) =>
                  setForm({ ...form, displayName: e.target.value })
                }
                placeholder="e.g. Aina & Hakim"
              />
            </label>
            <fieldset className="tf-field tf-star-input">
              <legend>Your rating *</legend>
              <div className="tf-star-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className={n <= form.rating ? "on" : ""}>
                    <input
                      type="radio"
                      name="rating"
                      value={n}
                      checked={form.rating === n}
                      onChange={() => setForm({ ...form, rating: n })}
                      aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
                    />
                    <span aria-hidden="true">★</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="tf-field">
              <span>Your comment *</span>
              <textarea
                rows={5}
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                aria-describedby="comment-count"
              />
              <small
                id="comment-count"
                className={
                  form.comment.trim().length > MAX_COMMENT
                    ? "tf-field-error"
                    : ""
                }
              >
                {form.comment.trim().length}/{MAX_COMMENT}
              </small>
            </label>
            <label className="tf-review-public">
              <input
                type="checkbox"
                checked={form.showPublic}
                onChange={(e) =>
                  setForm({ ...form, showPublic: e.target.checked })
                }
              />
              Show my review on the website
            </label>
            {error && (
              <p className="tf-field-error" role="alert">
                {error}
              </p>
            )}
            <button className="tf-pill" disabled={busy || !client}>
              {busy ? "Sending…" : "Send review"}
            </button>
          </form>
        )}
      </main>
      <Footer />
    </>
  );
}

export function ReviewsPage({ client, auth }) {
  return (
    <>
      <Header auth={auth} />
      <main id="main-content" className="tf-reviews-page">
        <ReviewsSection client={client} />
      </main>
      <Footer />
    </>
  );
}
