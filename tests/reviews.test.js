import { describe, expect, it } from "vitest";
import {
  MAX_COMMENT,
  feedbackLink,
  feedbackMessage,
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
  it("submits without reading the row back", async () => {
    const { client, calls } = fakeClient({ data: null, error: null });
    await submitReview(client, valid);
    expect(calls).toContainEqual(["from", "reviews"]);
    expect(calls.find((c) => c[0] === "insert")[1].show_public).toBe(true);
    expect(calls.some((c) => c[0] === "select")).toBe(false);
  });
  it("does not send an invalid review", async () => {
    const { client, calls } = fakeClient();
    await expect(submitReview(client, { ...valid, rating: 0 })).rejects.toThrow();
    expect(calls).toHaveLength(0);
  });
  it("asks only for public, not hidden reviews, newest first (AC7)", async () => {
    const { client, calls } = fakeClient();
    await listPublicReviews(client);
    expect(calls).toContainEqual(["eq", "show_public", true]);
    expect(calls).toContainEqual(["eq", "hidden", false]);
    expect(calls).toContainEqual(["order", "created_at", { ascending: false }]);
  });
  it("hides a review by id (US11 AC4)", async () => {
    const { client, calls } = fakeClient({ data: { id: "r1", hidden: true }, error: null });
    await setReviewHidden(client, "r1", true);
    expect(calls).toContainEqual(["update", { hidden: true }]);
    expect(calls).toContainEqual(["eq", "id", "r1"]);
  });
  it("passes database errors on", async () => {
    const { client } = fakeClient({ data: null, error: new Error("Too many reviews right now.") });
    await expect(submitReview(client, valid)).rejects.toThrow(/Too many/);
  });
});

describe("summaries and links", () => {
  it("averages to one decimal and counts (AC7)", () => {
    expect(reviewSummary([])).toEqual({ count: 0, average: null });
    expect(reviewSummary([{ rating: 5 }, { rating: 4 }, { rating: 4 }])).toEqual({ count: 3, average: 4.3 });
  });
  it("labels public, private and hidden reviews (US11 AC3)", () => {
    expect(reviewVisibility({ show_public: true, hidden: false })).toBe("Public");
    expect(reviewVisibility({ show_public: true, hidden: true })).toBe("Hidden");
    expect(reviewVisibility({ show_public: false, hidden: false })).toBe("Private");
  });
  it("builds the feedback link and message (US11 AC1)", () => {
    const link = feedbackLink("https://then-frame-app-forge.vercel.app");
    expect(link).toBe("https://then-frame-app-forge.vercel.app/#/review");
    const text = feedbackMessage("Aina Binti Ali", link);
    expect(text).toMatch(/^Hi Aina,/);
    expect(text).toContain(link);
    expect(feedbackMessage("", link)).toMatch(/^Hi there,/);
  });
});
