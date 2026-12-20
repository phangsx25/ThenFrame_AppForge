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
    order: () => Promise.resolve({ data: rows, error: null }),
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
    expect(screen.getByText("2 reviews")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});

describe("home page reviews", () => {
  it("shows marked examples only while there are no real reviews", async () => {
    render(<ReviewsSection client={client()} home />);
    expect(await screen.findByText(/Examples only/)).toBeInTheDocument();
    expect(screen.getAllByText("Example", { selector: ".tf-example-tag" })).toHaveLength(3);
  });

  it("shows up to three real reviews and a link to the rest", async () => {
    const rows = [1, 2, 3, 4].map((n) => ({
      id: String(n),
      display_name: `Couple ${n}`,
      rating: 5,
      comment: `Review ${n}`,
      created_at: "2026-12-20T10:00:00Z",
    }));
    render(<ReviewsSection client={client({ rows })} home />);
    await screen.findByText("4 reviews");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByText(/Examples only/)).toBeNull();
    expect(screen.getByRole("link", { name: "Read all reviews" })).toHaveAttribute("href", "#/reviews");
  });
});
