import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ReviewFormPage, ReviewsSection } from "../src/components/ReviewsPage";

vi.mock("../src/components/Layout", () => ({ Header: () => null }));
vi.mock("../src/components/UI", async (orig) => ({ ...(await orig()), Footer: () => null }));

const TOKEN = "0b9c1c1e-6f4f-4c55-9d7e-0d6e7b1d2a3f";

function client({ rows = [], link = "valid" } = {}) {
  const inserted = [];
  const query = {
    select: () => query,
    eq: () => query,
    order: () => query,
    then: (resolve) => resolve({ data: rows, error: null }),
  };
  const rpc = (name, args) => {
    if (name === "feedback_link_status") return Promise.resolve({ data: link, error: null });
    inserted.push(args);
    return Promise.resolve({ data: null, error: null });
  };
  return { from: () => query, rpc, inserted };
}

describe("ReviewFormPage (US10)", () => {
  it("has the public box unticked by default (AC2)", async () => {
    render(<ReviewFormPage client={client()} auth={{}} token={TOKEN} />);
    expect(await screen.findByLabelText("Show my review on the website")).not.toBeChecked();
  });

  it("refuses a used, expired or made-up link", async () => {
    const { unmount } = render(<ReviewFormPage client={client({ link: "used" })} auth={{}} token={TOKEN} />);
    expect(await screen.findByText(/already left a review/)).toBeInTheDocument();
    unmount();
    render(<ReviewFormPage client={client({ link: "expired" })} auth={{}} token={TOKEN} />);
    expect(await screen.findByText(/has expired/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send review" })).toBeNull();
  });

  it("shows an error and saves nothing without a rating (AC6)", async () => {
    const c = client();
    render(<ReviewFormPage client={c} auth={{}} token={TOKEN} />);
    await screen.findByLabelText(/Your name/);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Aina" } });
    fireEvent.change(screen.getByLabelText(/Your comment/), { target: { value: "Great" } });
    fireEvent.click(screen.getByRole("button", { name: "Send review" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/rating/);
    expect(c.inserted).toHaveLength(0);
  });

  it("sends a review and thanks the couple (AC1, AC5)", async () => {
    const c = client();
    render(<ReviewFormPage client={c} auth={{}} token={TOKEN} />);
    await screen.findByLabelText(/Your name/);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Aina & Hakim" } });
    fireEvent.click(screen.getByLabelText("4 stars"));
    fireEvent.change(screen.getByLabelText(/Your comment/), { target: { value: "So kind and calm." } });
    fireEvent.click(screen.getByRole("button", { name: "Send review" }));
    await screen.findByText("Thank you, Aina!");
    expect(c.inserted[0]).toMatchObject({ p_token: TOKEN, p_rating: 4, p_show_public: false });
    expect(screen.getByText(/won't be shown on the website/)).toBeInTheDocument();
  });
});

describe("ReviewsSection (US10 AC7)", () => {
  it("shows the average, the count and the reviews", async () => {
    const rows = [
      { id: "1", display_name: "Aina", rating: 5, comment: "Lovely", created_at: "2026-12-20T10:00:00Z" },
      { id: "2", display_name: "Siti", rating: 4, comment: "Great", created_at: "2026-12-19T10:00:00Z" },
    ];
    render(<ReviewsSection client={client({ rows })} />);
    await waitFor(() => expect(screen.getByText("4.5")).toBeInTheDocument());
    expect(screen.getByText("· 2 reviews")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});

describe("home page reviews", () => {
  const example = (n) => ({ id: `x${n}`, display_name: "Example couple", rating: 5, comment: `Example ${n}`, is_example: true });
  const real = (n) => ({
    id: String(n),
    display_name: `Couple ${n}`,
    rating: 5,
    comment: `Review ${n}`,
    created_at: "2026-12-20T10:00:00Z",
    is_example: false,
  });

  it("marks example reviews and always offers View all reviews", async () => {
    render(<ReviewsSection client={client({ rows: [example(1), example(2), example(3)] })} home />);
    expect(await screen.findByText(/Examples only/)).toBeInTheDocument();
    expect(screen.getAllByText("Example", { selector: ".tf-example-tag" })).toHaveLength(3);
    expect(screen.getByRole("link", { name: /View all reviews/ })).toHaveAttribute("href", "#/reviews");
    expect(screen.queryByRole("link", { name: "Manage reviews" })).toBeNull();
  });

  it("shows three reviews, counts only real ones, and links the admin to manage them", async () => {
    const rows = [real(1), real(2), real(3), real(4), example(1)];
    render(<ReviewsSection client={client({ rows })} auth={{ isAdmin: true }} home />);
    await screen.findByText("· 4 reviews");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByText(/Examples only/)).toBeNull();
    expect(screen.getByRole("link", { name: "Manage reviews" })).toHaveAttribute("href", "#/admin/reviews");
  });
});

describe("review form errors", () => {
  it("lists every missing field at once", async () => {
    const { reviewErrors } = await import("../src/lib/reviews.js");
    const errors = reviewErrors({ displayName: "", rating: 0, comment: "" });
    expect(Object.keys(errors).sort()).toEqual(["comment", "displayName", "rating"]);
    expect(reviewErrors({ displayName: "A", rating: 5, comment: "Lovely" })).toEqual({});
  });
});

describe("review form shows all errors together", () => {
  it("shows the name, rating and comment errors in one go", async () => {
    const { ReviewFormPage } = await import("../src/components/ReviewsPage.jsx");
    const status = { data: "valid", error: null };
    const c = { rpc: async (fn) => (fn === "feedback_link_status" ? status : { data: null, error: null }) };
    render(<ReviewFormPage client={c} auth={{}} token="11111111-1111-4111-8111-111111111111" />);
    await screen.findByLabelText(/Your name/);
    fireEvent.click(screen.getByRole("button", { name: "Send review" }));
    expect(screen.getAllByRole("alert")).toHaveLength(3);
  });
});
