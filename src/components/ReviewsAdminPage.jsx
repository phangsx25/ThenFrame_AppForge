import { useEffect, useState } from "react";
import { Notice } from "./UI";
import { Stars } from "./ReviewsPage";
import { listAllReviews, reviewVisibility, setReviewHidden } from "../lib/reviews";

// US11: every review, public and private, newest first. The admin can hide a
// public review so it leaves the website at once, and unhide it.
export default function ReviewsAdminPage({ client }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    let alive = true;
    listAllReviews(client)
      .then((rows) => alive && setReviews(rows))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [client]);

  async function toggle(review) {
    setBusy(review.id);
    setError("");
    setMessage("");
    try {
      const updated = await setReviewHidden(client, review.id, !review.hidden);
      setReviews((list) => list.map((r) => (r.id === updated.id ? updated : r)));
      setMessage(
        updated.hidden
          ? `${updated.display_name}'s review is hidden from the website.`
          : `${updated.display_name}'s review is back on the website.`,
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  }

  const shown = reviews.filter((r) => reviewVisibility(r) === "Public").length;
  return (
    <>
      <Notice error>{error}</Notice>
      <Notice>{message}</Notice>
      <section className="dashboard-card">
        <h2>Reviews</h2>
        <p>
          {loading
            ? "Loading…"
            : `${reviews.length} ${reviews.length === 1 ? "review" : "reviews"} · ${shown} on the website`}
        </p>
        {!loading && !reviews.length ? (
          <p className="overview-empty">
            No reviews yet. Send a couple the feedback link from Booking.
          </p>
        ) : (
          <ul className="review-admin-list">
            {reviews.map((r) => {
              const state = reviewVisibility(r);
              return (
                <li key={r.id}>
                  <div>
                    <strong>
                      {r.display_name}
                      {r.is_example && <span className="tf-example-tag">Example</span>}
                    </strong>
                    <Stars rating={r.rating} />
                    <p>{r.comment}</p>
                    <small>
                      {new Date(r.created_at).toLocaleDateString("en-MY", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · <span className={`review-state ${state.toLowerCase()}`}>{state}</span>
                      {r.enquiry?.reference && <> · {r.enquiry.reference}</>}
                    </small>
                  </div>
                  {r.show_public && (
                    <button
                      type="button"
                      className="button-outline small"
                      disabled={busy === r.id}
                      onClick={() => toggle(r)}
                    >
                      {r.hidden ? "Unhide" : "Hide"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
