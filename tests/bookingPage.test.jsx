import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import BookingPage from "../src/components/BookingPage";

const rows = [
  { id: "1", reference: "TF-0001", name: "A", status: "new", event_dates: "2027-03-13", packages: [], add_ons: [], reference_albums: [], payment_status: "unpaid", deposit_paid: 0, created_at: "2026-12-09T00:00:00Z" },
  { id: "2", reference: "TF-0002", name: "B", status: "booked", shoot_date: "2027-02-20", packages: [], add_ons: [], reference_albums: [], total_price: 4900, deposit_paid: 900, payment_status: "deposit", created_at: "2026-12-01T00:00:00Z" },
  { id: "3", reference: "TF-0003", name: "C", status: "completed", shoot_date: "2026-11-28", packages: [], add_ons: [], reference_albums: [], total_price: 1850, deposit_paid: 1850, payment_status: "paid", drive_link: "https://drive.google.com/x", delivered_at: "2026-12-08T00:00:00Z", created_at: "2026-11-10T00:00:00Z" },
];

function client() {
  const q = new Proxy({}, { get: (_, k) => (k === "then" ? (r) => r({ data: rows, error: null }) : vi.fn(() => q)) });
  return { from: vi.fn(() => q) };
}

describe("booking page money cards (US06)", () => {
  it("counts revenue from completed shoots only, and the balance from booked ones", async () => {
    render(<BookingPage client={client()} />);
    const revenue = (await screen.findByText("Total revenue")).closest("article");
    expect(revenue).toHaveTextContent("RM 1,850");
    expect(screen.getByText("Payments received").closest("article")).toHaveTextContent("RM 2,750");
    expect(screen.getByText("Balance to collect").closest("article")).toHaveTextContent("RM 4,000");
  });
});
