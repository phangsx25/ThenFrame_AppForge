import { useEffect, useState } from "react";
import { Header } from "./Layout";
import { Footer, Notice } from "./UI";
import {
  MAX_COMMENT,
  MAX_NAME,
  feedbackLinkStatus,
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
// Shown on the home page only while there are no real reviews, clearly
// marked as examples so the layout can be seen.
const EXAMPLE_REVIEWS = [
  {
    id: "example-1",
    display_name: "Example couple",
    rating: 5,
    comment: "The team was calm and kind all day, and every tradition was captured beautifully.",
  },
  {
    id: "example-2",
    display_name: "Example couple",
    rating: 5,
    comment: "We received our photos on time and they felt just like the day itself.",
  },
  {
    id: "example-3",
    display_name: "Example couple",
    rating: 4,
    comment: "Easy to book on WhatsApp and very patient with our families.",
  },
];

export function ReviewsSection({ client, home = false }) {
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
  const examples = home && !loading && !error && !count;
  const shown = examples ? EXAMPLE_REVIEWS : home ? reviews.slice(0, 3) : reviews;
  return (
    <section className={`tf-reviews page-width${home ? " tf-reviews-home" : ""}`} aria-labelledby="reviews-title">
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
      ) : !count && !examples ? (
        <p className="tf-reviews-empty">No reviews yet.</p>
      ) : (
        <>
          {examples ? (
            <p className="tf-reviews-note">
              Examples only. Reviews from our couples will appear here.
            </p>
          ) : (
            <p className="tf-reviews-summary">
              <strong>{average.toFixed(1)}</strong>
              <Stars rating={average} />
              <span>
                {count} {count === 1 ? "review" : "reviews"}
              </span>
            </p>
          )}
          <ul className="tf-reviews-list">
            {shown.map((r) => (
              <li key={r.id} className={examples ? "is-example" : ""}>
                {examples && <span className="tf-example-tag">Example</span>}
                <Stars rating={r.rating} />
                <p>“{r.comment}”</p>
                <small>
                  {r.display_name}
                  {r.created_at && ` · ${formatDate(r.created_at)}`}
                </small>
              </li>
            ))}
          </ul>
          {home && count > 0 && (
            <a className="text-link" href="#/reviews">
              Read all reviews
            </a>
          )}
        </>
      )}
    </section>
  );
}

const EMPTY = { displayName: "", rating: 0, comment: "", showPublic: false };

// US10: the review form couples open from the studio's feedback link.
const LINK_MESSAGES = {
  used: ["Thank you, you've already left a review.", "Each feedback link can be used once."],
  expired: [
    "This feedback link has expired.",
    "Links work for 30 days. Please contact the studio on WhatsApp for a new one.",
  ],
  invalid: [
    "This feedback link isn't valid.",
    "Please use the personal link the studio sent you on WhatsApp.",
  ],
};

export function ReviewFormPage({ client, auth, token }) {
  const [form, setForm] = useState(EMPTY);
  const [link, setLink] = useState(client ? "checking" : "invalid");

  useEffect(() => {
    if (!client) return;
    let alive = true;
    feedbackLinkStatus(client, token)
      .then((status) => alive && setLink(status))
      .catch(() => alive && setLink("error"));
    return () => {
      alive = false;
    };
  }, [client, token]);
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
      setSent(await submitReview(client, token, form));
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
        {link === "checking" ? (
          <p role="status" className="loading">
            Opening your review form…
          </p>
        ) : link === "error" ? (
          <div className="tf-review-form tf-review-thanks">
            <h1>Something went wrong.</h1>
            <p>The review form could not be opened. Please refresh the page.</p>
          </div>
        ) : LINK_MESSAGES[link] && !sent ? (
          <div className="tf-review-form tf-review-thanks" role="status">
            <h1>{LINK_MESSAGES[link][0]}</h1>
            <p>{LINK_MESSAGES[link][1]}</p>
            <a className="tf-pill" href="#/reviews">
              Read reviews
            </a>
          </div>
        ) : sent ? (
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
