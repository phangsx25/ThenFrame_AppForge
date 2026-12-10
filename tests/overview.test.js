import { describe, expect, it } from "vitest";
import { formatDay, packageName, studioOverview } from "../src/lib/overview";

const today = new Date(2026, 11, 10); // 10 Dec 2026
const rows = [
  { id: "1", reference: "TF-0001", status: "new", event_dates: "2027-03-13", created_at: "2026-12-09T10:00:00Z", packages: [] },
  { id: "2", reference: "TF-0002", status: "new", event_dates: "2027-02-20", created_at: "2026-12-10T05:00:00Z", packages: [] },
  { id: "3", reference: "TF-0003", status: "booked", shoot_date: "2027-02-20", total_price: 4900, deposit_paid: 900, payment_status: "deposit", created_at: "2026-12-01T00:00:00Z" },
  { id: "4", reference: "TF-0004", status: "booked", shoot_date: "2027-01-16", total_price: 1200, deposit_paid: 300, payment_status: "deposit", created_at: "2026-12-04T00:00:00Z" },
  { id: "5", reference: "TF-0005", status: "completed", shoot_date: "2026-11-28", total_price: 1850, deposit_paid: 1850, payment_status: "paid", delivered_at: "2026-12-08T02:00:00Z", created_at: "2026-11-10T00:00:00Z" },
  { id: "6", reference: "TF-0006", status: "booked", shoot_date: "2026-12-01", total_price: 500, deposit_paid: 0, payment_status: "unpaid", created_at: "2026-11-01T00:00:00Z" },
  { id: "7", reference: "TF-0007", status: "declined", event_dates: "2026-12-24", created_at: "2026-11-28T00:00:00Z" },
];

describe("studio overview", () => {
  const o = studioOverview(rows, today);

  it("lists new enquiries newest first and flags a date already booked", () => {
    expect(o.newCount).toBe(2);
    expect(o.needsReply.map((e) => e.reference)).toEqual(["TF-0002", "TF-0001"]);
    expect(o.needsReply[0].clash).toBe(true);
    expect(o.needsReply[1].clash).toBe(false);
  });

  it("shows booked shoots from today onwards in date order", () => {
    expect(o.upcoming.map((e) => e.reference)).toEqual(["TF-0004", "TF-0003"]);
    expect(o.upcomingCount).toBe(2);
    expect(o.nextShoot).toBe("2027-01-16");
    expect(o.upcoming[0].balance).toBe(900);
  });

  it("adds up what is still to collect on every booked shoot", () => {
    expect(o.outstanding).toBe(4000 + 900 + 500);
  });

  it("counts work delivered this month", () => {
    expect(o.completedThisMonth).toBe(1);
  });

  it("formats dates and package names for the lists", () => {
    expect(formatDay("2027-01-16")).toBe("16 Jan 2027");
    expect(formatDay("")).toBe("");
    expect(packageName("Photography: Akad + Sanding (RM 2,000)")).toBe("Akad + Sanding");
  });
});
