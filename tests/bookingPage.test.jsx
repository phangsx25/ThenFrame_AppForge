import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import BookingPage from "../src/components/BookingPage";

const rows = [
  { id: "1", reference: "TF-0001", name: "A", phone: "012-345 6789", status: "new", event_dates: "2027-03-13", packages: [], add_ons: [], reference_albums: [], payment_status: "unpaid", deposit_paid: 0, created_at: "2026-12-09T00:00:00Z" },
  { id: "2", reference: "TF-0002", name: "B", status: "booked", shoot_date: "2027-02-20", packages: [], add_ons: [], reference_albums: [], total_price: 4900, deposit_paid: 900, payment_status: "deposit", created_at: "2026-12-01T00:00:00Z" },
  { id: "4", reference: "TF-0004", name: "D", phone: "+60123456789", status: "booked", shoot_date: "2027-05-01", packages: [], add_ons: [], reference_albums: [], total_price: 2000, deposit_paid: 2000, payment_status: "paid", created_at: "2026-12-02T00:00:00Z" },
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
    expect(screen.getByText("Deposits received").closest("article")).toHaveTextContent("RM 2,900");
    expect(screen.getByText("Balance to collect").closest("article")).toHaveTextContent("RM 4,000");
  });
});

describe("payment dialog (Sprint 4)", () => {
  it("shows what is left and works out the status from the amount", async () => {
    render(<BookingPage client={client()} />);
    fireEvent.click(await screen.findByRole("button", { name: /Waiting for payment/ }));
    fireEvent.click(screen.getByRole("button", { name: "Update payment" }));
    expect(screen.getByText("Received so far").parentElement).toHaveTextContent("RM 900");
    expect(screen.getByText("Remaining").parentElement).toHaveTextContent("RM 4,000");
    expect(screen.queryByRole("combobox", { name: /Payment status/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Full balance RM 4,000" }));
    expect(screen.getByText(/After saving/)).toHaveTextContent("RM 0 left");
    expect(screen.getByText(/After saving/)).toHaveTextContent("Fully paid");
  });

  it("blocks a payment bigger than what is left", async () => {
    render(<BookingPage client={client()} />);
    fireEvent.click(await screen.findByRole("button", { name: /Waiting for payment/ }));
    fireEvent.click(screen.getByRole("button", { name: "Update payment" }));
    fireEvent.change(screen.getByLabelText("Add a payment (RM)"), { target: { value: "5000" } });
    expect(screen.getByRole("alert")).toHaveTextContent("Only RM 4,000 is left to pay.");
    expect(screen.getByRole("button", { name: "Save payment" })).toBeDisabled();
  });
});

describe("booking stages (Sprint 4)", () => {
  it("puts each booking in the tab for its stage", async () => {
    render(<BookingPage client={client()} />);
    expect(await screen.findByRole("button", { name: /New enquiries\s*1/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /Waiting for payment\s*1/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ready to deliver\s*1/ })).toBeInTheDocument();
    expect(screen.getByText(/TF-0001/)).toBeInTheDocument();
    expect(screen.queryByText(/TF-0002/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Ready to deliver/ }));
    expect(screen.getByText(/TF-0004/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mark as delivered" })).toBeInTheDocument();
  });

  it("shows the same number on another enquiry", async () => {
    render(<BookingPage client={client()} />);
    expect(await screen.findByText("Same number as TF-0004")).toBeInTheDocument();
  });

  it("opens the WhatsApp menu with the confirmation and calendar link", async () => {
    render(<BookingPage client={client()} />);
    fireEvent.click(await screen.findByRole("button", { name: /Waiting for payment/ }));
    fireEvent.click(screen.getByRole("button", { name: "Send WhatsApp ▾" }));
    const confirm = screen.getByRole("menuitem", { name: /Send confirmation/ });
    const text = decodeURIComponent(confirm.getAttribute("href"));
    expect(text).toContain("your ThenFrame booking is confirmed");
    expect(text).toContain("calendar.google.com");
    expect(screen.getByRole("menuitem", { name: /Send reminder/ })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("asks before undoing a booking that has money received", async () => {
    render(<BookingPage client={client()} />);
    fireEvent.click(await screen.findByRole("button", { name: /Waiting for payment/ }));
    fireEvent.click(screen.getByRole("button", { name: "Undo booking" }));
    expect(screen.getByText(/RM 900 received/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keep booking" })).toBeInTheDocument();
  });

  it("changes the date on a calendar that marks booked days", async () => {
    render(<BookingPage client={client()} />);
    fireEvent.click(await screen.findByRole("button", { name: /Waiting for payment/ }));
    fireEvent.click(screen.getByRole("button", { name: "Change date" }));
    expect(screen.getByRole("group", { name: "Choose the new shoot date" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /current date/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save new date" })).toBeDisabled();
  });
});
