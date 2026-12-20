import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ReviewFormPage, ReviewsSection } from "../src/components/ReviewsPage";

vi.mock("../src/components/Layout", () => ({ Header: () => null }));
vi.mock("../src/components/UI", async (orig) => ({ ...(await orig()), Footer: () => null }));

function client({ rows = [], insertError = null } = {}) {
  const inserted = [];
  const query = {
    select: () => query,
    eq: () => query,
    order: () => Promise.resolve({ data: rows, error: null }),
    insert: (row) => (inserted.push(row), Promise.resolve({ data: null, error: insertError })),
  };
  return { from: () => query, inserted };
}

describe("ReviewFormPage (US10)", () => {
  it("has the public box unticked by default (AC2)", () => {
    render(<ReviewFormPage client={client()} auth={{}} />);
    expect(screen.getByLabelText("Show my review on the website")).not.toBeChecked();
  });

  it("shows an error and saves nothing without a rating (AC6)", () => {
    const c = client();
    render(<ReviewFormPage client={c} auth={{}} />);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Aina" } });
    fireEvent.change(screen.getByLabelText(/Your comment/), { target: { value: "Great" } });
    fireEvent.click(screen.getByRole("button", { name: "Send review" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/rating/);
    expect(c.inserted).toHaveLength(0);
  });

  it("sends a review and thanks the couple (AC1, AC5)", async () => {
    const c = client();
    render(<ReviewFormPage client={c} auth={{}} />);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: "Aina & Hakim" } });
    fireEvent.click(screen.getByLabelText("4 stars"));
    fireEvent.change(screen.getByLabelText(/Your comment/), { target: { value: "So kind and calm." } });
    fireEvent.click(screen.getByRole("button", { name: "Send review" }));
    await screen.findByText("Thank you, Aina!");
    expect(c.inserted[0]).toMatchObject({ rating: 4, show_public: false });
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
    expect(screen.getByText("2 reviews")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});
