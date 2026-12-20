import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PortfolioSection } from "../src/components/PublicPages";

vi.mock("../src/lib/motion", () => ({ useHorizontalGallery: () => {}, useScrollReveal: () => {} }));

const collections = ["One", "Two", "Three", "Four"].map((title, i) => ({
  id: `c${i + 1}`,
  title,
  style: i % 2 ? "Reception" : "Solemnisation",
  visibility: "public",
}));

function client(ranking) {
  const query = (data) => {
    const q = {
      select: () => q,
      eq: () => q,
      order: () => q,
      then: (resolve) => resolve({ data, error: null }),
    };
    return q;
  };
  return {
    from: (table) => query(table === "gallery_collections" ? collections : []),
    rpc: () => Promise.resolve({ data: ranking, error: null }),
  };
}

const three = [
  { collection_id: "c3", saves: 5 },
  { collection_id: "c1", saves: 2 },
  { collection_id: "c4", saves: 1 },
];

describe("Most Loved on the portfolio (US12)", () => {
  it("filters the portfolio to the most saved albums, highest first", async () => {
    render(<PortfolioSection client={client(three)} />);
    fireEvent.click(await screen.findByRole("button", { name: "Most Loved" }));
    const titles = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(expect.arrayContaining(["Three", "One", "Four"]));
    expect(titles).not.toContain("Two");
    expect(screen.getByLabelText("Saved 5 times")).toBeInTheDocument();
  });

  it("hides the tabs until three albums have saves", async () => {
    render(<PortfolioSection client={client(three.slice(0, 2))} />);
    await screen.findByText("One");
    expect(screen.queryByRole("button", { name: "Most Loved" })).toBeNull();
  });
});
