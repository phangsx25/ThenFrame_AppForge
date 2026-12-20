import { describe, expect, it, vi } from "vitest";
import {
  MAX_COMMENT,
  createFeedbackLink,
  feedbackLink,
  feedbackLinkStatus,
  feedbackMessage,
  feedbackState,
  listPublicReviews,
  reviewSummary,
  reviewValues,
  reviewVisibility,
  setReviewHidden,
  submitReview,
} from "../src/lib/reviews";

const valid = { displayName: " Aina & Hakim ", rating: 5, comment: " Lovely day ", showPublic: true };

describe("reviewValues (US10 AC1, AC2, AC6)", () => {
  it("trims and returns the row", () => {
    expect(reviewValues(valid)).toEqual({
      display_name: "Aina & Hakim",
      rating: 5,
      comment: "Lovely day",
      show_public: true,
    });
  });
  it("keeps the review private unless the box is ticked", () => {
    expect(reviewValues({ ...valid, showPublic: undefined }).show_public).toBe(false);
  });
  it("refuses a missing rating", () => {
    expect(() => reviewValues({ ...valid, rating: 0 })).toThrow(/rating/);
    expect(() => reviewValues({ ...valid, rating: 6 })).toThrow(/rating/);
  });
  it("refuses an empty or over-long comment", () => {
    expect(() => reviewValues({ ...valid, comment: "   " })).toThrow(/comment/);
    expect(() => reviewValues({ ...valid, comment: "a".repeat(MAX_COMMENT + 1) })).toThrow(/500/);
    expect(reviewValues({ ...valid, comment: "a".repeat(MAX_COMMENT) }).comment).toHaveLength(MAX_COMMENT);
  });
  it("refuses a missing name", () => {
    expect(() => reviewValues({ ...valid, displayName: "" })).toThrow(/name/);
  });
});

function fakeClient(result = { data: [], error: null }) {
  const calls = [];
  const chain = new Proxy(
    {},
    {
      get(_, key) {
        if (key === "then") return (resolve) => resolve(result);
        return (...args) => {
          calls.push([key, ...args]);
          return chain;
        };
      },
    },
  );
  return { client: { from: (t) => (calls.push(["from", t]), chain) }, calls };
}

describe("review requests", () => {
  it("submits through the personal link (US10 AC1)", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: null });
    await submitReview({ rpc }, "tok", valid);
    expect(rpc).toHaveBeenCalledWith("submit_review", {
      p_token: "tok",
      p_display_name: "Aina & Hakim",
      p_rating: 5,
      p_comment: "Lovely day",
      p_show_public: true,
    });
  });
  it("does not send an invalid review", async () => {
    const rpc = vi.fn();
    await expect(submitReview({ rpc }, "tok", { ...valid, rating: 0 })).rejects.toThrow();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("asks only for public, not hidden reviews, newest first (AC7)", async () => {
    const { client, calls } = fakeClient();
    await listPublicReviews(client);
    expect(calls).toContainEqual(["eq", "show_public", true]);
    expect(calls).toContainEqual(["eq", "hidden", false]);
    expect(calls).toContainEqual(["order", "is_example", { ascending: true }]);
    expect(calls).toContainEqual(["order", "created_at", { ascending: false }]);
  });
  it("hides a review by id (US11 AC4)", async () => {
    const { client, calls } = fakeClient({ data: { id: "r1", hidden: true }, error: null });
    await setReviewHidden(client, "r1", true);
    expect(calls).toContainEqual(["update", { hidden: true }]);
    expect(calls).toContainEqual(["eq", "id", "r1"]);
  });
  it("passes database errors on", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: new Error("This feedback link has expired.") });
    await expect(submitReview({ rpc }, "tok", valid)).rejects.toThrow(/expired/);
  });
  it("checks a link without calling the database for a malformed code", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: "used", error: null });
    expect(await feedbackLinkStatus({ rpc }, "not-a-code")).toBe("invalid");
    expect(rpc).not.toHaveBeenCalled();
    const token = "0b9c1c1e-6f4f-4c55-9d7e-0d6e7b1d2a3f";
    expect(await feedbackLinkStatus({ rpc }, token)).toBe("used");
    expect(rpc).toHaveBeenCalledWith("feedback_link_status", { p_token: token });
  });
  it("creates a booking's link (US11 AC1)", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: "tok", error: null });
    expect(await createFeedbackLink({ rpc }, "e1")).toBe("tok");
    expect(rpc).toHaveBeenCalledWith("admin_create_feedback_link", { p_enquiry: "e1" });
  });
});

describe("summaries and links", () => {
  it("averages to one decimal and counts (AC7)", () => {
    expect(reviewSummary([])).toEqual({ count: 0, average: null });
    expect(reviewSummary([{ rating: 5 }, { rating: 4 }, { rating: 4 }])).toEqual({ count: 3, average: 4.3 });
    expect(reviewSummary([{ rating: 1, is_example: true }, { rating: 5 }])).toEqual({ count: 1, average: 5 });
  });
  it("labels public, private and hidden reviews (US11 AC3)", () => {
    expect(reviewVisibility({ show_public: true, hidden: false })).toBe("Public");
    expect(reviewVisibility({ show_public: true, hidden: true })).toBe("Hidden");
    expect(reviewVisibility({ show_public: false, hidden: false })).toBe("Private");
  });
  it("builds the feedback link and message (US11 AC1)", () => {
    const link = feedbackLink("tok", "https://then-frame-app-forge.vercel.app");
    expect(link).toBe("https://then-frame-app-forge.vercel.app/#/review/tok");
    const text = feedbackMessage("Aina Binti Ali", link);
    expect(text).toMatch(/^Hi Aina,/);
    expect(text).toContain(link);
    expect(feedbackMessage("", link)).toMatch(/^Hi there,/);
  });
  it("shows the link state next to the button", () => {
    const now = new Date("2026-12-21T00:00:00Z");
    expect(feedbackState({}, now).key).toBe("none");
    expect(feedbackState({ feedback_used_at: "2026-12-20" }, now).label).toBe("Reviewed");
    expect(feedbackState({ feedback_sent_at: "2026-12-01T00:00:00Z" }, now).label).toMatch(/^Link sent · expires 31 Dec/);
    expect(feedbackState({ feedback_sent_at: "2026-11-01T00:00:00Z" }, now).key).toBe("expired");
  });
});
