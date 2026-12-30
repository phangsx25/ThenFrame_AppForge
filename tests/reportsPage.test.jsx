import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import ReportsPage from "../src/components/ReportsPage";

const at = (y, m, d) => new Date(y, m - 1, d, 12).toISOString();
const tables = {
  enquiries: [
    { id: "1", reference: "TF-0001", name: "Aina & Hakim", status: "booked", created_at: at(2026, 12, 2), shoot_date: "2026-12-20", total_price: 3000, deposit_paid: 900, payment_status: "deposit", packages: [] },
  ],
  reviews: [{ id: "r1", rating: 5, show_public: true, hidden: false, created_at: at(2026, 12, 3) }],
  collection_saves: [],
  gallery_collections: [],
};

function client() {
  return {
    from(table) {
      const query = {
        select: () => query,
        eq: () => query,
        order: () => query,
        then: (resolve) => resolve({ data: tables[table], error: null }),
      };
      return query;
    },
  };
}

describe("ReportsPage (US17)", () => {
  it("opens on this month's report (AC01)", async () => {
    render(<ReportsPage client={client()} today={new Date(2026, 11, 30)} />);
    expect(await screen.findByText("Aina & Hakim")).toBeInTheDocument();
    expect(screen.getByText("ThenFrame studio report · December 2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Print" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export Excel" })).toBeInTheDocument();
  });

  it("says each section is empty for a month with no data (AC02, AC07)", async () => {
    render(<ReportsPage client={client()} today={new Date(2026, 11, 30)} />);
    await screen.findByText("Aina & Hakim");
    fireEvent.change(screen.getByLabelText("Month"), { target: { value: "2026-10" } });
    expect(screen.getByText("No shoots in October 2026.")).toBeInTheDocument();
    expect(screen.getByText("No enquiries in October 2026.")).toBeInTheDocument();
    expect(screen.getByText("No new reviews in October 2026.")).toBeInTheDocument();
    expect(screen.getByText("No saved collections yet.")).toBeInTheDocument();
    const enquiriesCard = screen.getByText("Enquiries received").closest("article");
    expect(within(enquiriesCard).getByText("0")).toBeInTheDocument();
  });
});
