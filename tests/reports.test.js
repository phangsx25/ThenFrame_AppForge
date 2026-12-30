import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { buildReportWorkbook, monthLabel, monthOf, monthlyReport, previousMonth } from "../src/lib/reports";

// Timestamps built in the local time zone, so the tests pass in Kuala Lumpur and on CI.
const at = (y, m, d, h = 12, min = 0) => new Date(y, m - 1, d, h, min).toISOString();

const enquiries = [
  // December 2026 enquiries
  { id: "1", reference: "TF-0001", name: "Aina & Hakim", status: "booked", created_at: at(2026, 12, 1, 0, 5), shoot_date: "2026-12-20", total_price: 3000, deposit_paid: 900, payment_status: "deposit", packages: ["Photography: Akad + Sanding (RM 3,000)"] },
  { id: "2", reference: "TF-0002", name: "Sara & Imran", status: "completed", created_at: at(2026, 12, 31, 23, 30), shoot_date: "2026-12-05", total_price: 1500, deposit_paid: 1500, payment_status: "paid", delivered_at: at(2026, 12, 28), packages: ["Videography: Akad (RM 1,500)"] },
  { id: "3", reference: "TF-0003", name: "Nur", status: "new", created_at: at(2026, 12, 15), packages: [] },
  { id: "4", reference: "TF-0004", name: "Lee", status: "declined", created_at: at(2026, 12, 16), packages: [] },
  // November: one enquiry, and a booking whose shoot is in January
  { id: "5", reference: "TF-0005", name: "Farah, \"Faz\"", status: "booked", created_at: at(2026, 11, 30, 23, 59), shoot_date: "2027-01-02", total_price: 2000, deposit_paid: 0, payment_status: "unpaid", packages: [] },
];
const reviews = [
  { id: "r1", rating: 5, show_public: true, hidden: false, created_at: at(2026, 12, 3) },
  { id: "r2", rating: 4, show_public: true, hidden: true, created_at: at(2026, 12, 4) },
  { id: "r3", rating: 4, show_public: false, hidden: false, created_at: at(2026, 12, 5) },
  { id: "r4", rating: 5, show_public: true, hidden: false, created_at: at(2026, 12, 6), is_example: true },
  { id: "r5", rating: 1, show_public: true, hidden: false, created_at: at(2027, 1, 1, 0, 1) },
];
const collections = [
  { id: "a", title: "Garden Akad" },
  { id: "b", title: "Beach Sanding" },
  { id: "c", title: "Songket Story" },
  { id: "d", title: "Night Reception" },
];
const saves = { a: 2, b: 9, c: 5, d: 1, gone: 50 };
const data = { enquiries, reviews, saves, collections };

describe("month helpers", () => {
  it("keeps the first and last minutes of a month in that month", () => {
    expect(monthOf(at(2026, 12, 1, 0, 0))).toBe("2026-12");
    expect(monthOf(at(2026, 12, 31, 23, 59))).toBe("2026-12");
    expect(monthOf(at(2027, 1, 1, 0, 0))).toBe("2027-01");
    expect(monthOf("2026-12-31")).toBe("2026-12");
    expect(monthOf("")).toBe("");
  });

  it("goes back a month across the new year", () => {
    expect(previousMonth("2027-01")).toBe("2026-12");
    expect(previousMonth("2026-12")).toBe("2026-11");
    expect(monthLabel("2026-12")).toBe("December 2026");
  });
});

describe("monthly report (US17)", () => {
  const r = monthlyReport(data, "2026-12");

  it("counts this month's enquiries against last month (AC03)", () => {
    expect(r.enquiries).toEqual({ count: 4, lastMonth: 1, change: 3 });
  });

  it("shows bookings confirmed as a share of the enquiries (AC03)", () => {
    expect(r.confirmed).toEqual({ count: 2, rate: 50 });
  });

  it("works out money collected and still to collect on this month's shoots (AC03)", () => {
    expect(r.collected).toBe(2400);
    expect(r.toCollect).toBe(2100);
    expect(r.delivered).toBe(1);
  });

  it("lists the month's bookings in date order with totals (AC04)", () => {
    expect(r.bookings.map((b) => b.reference)).toEqual(["TF-0002", "TF-0001"]);
    expect(r.bookings[1]).toMatchObject({ couple: "Aina & Hakim", package: "Akad + Sanding", total: 3000, paid: 900, status: "Booked" });
    expect(r.totals).toEqual({ total: 4500, paid: 2400, balance: 2100 });
  });

  it("shows each status with its count and share (AC05)", () => {
    expect(r.byStatus.map((s) => [s.label, s.count, s.share])).toEqual([
      ["New", 1, 25],
      ["Booked", 1, 25],
      ["Completed", 1, 25],
      ["Declined", 1, 25],
    ]);
  });

  it("summarises real reviews only and the top 3 saved collections (AC06)", () => {
    expect(r.reviews).toEqual({ count: 3, average: 4.3, shown: 1, hidden: 1, private: 1 });
    expect(r.topSaved.map((c) => [c.title, c.saves])).toEqual([
      ["Beach Sanding", 9],
      ["Songket Story", 5],
      ["Garden Akad", 2],
    ]);
  });

  it("changes every figure for another month (AC02)", () => {
    const jan = monthlyReport(data, "2027-01");
    expect(jan.enquiries.count).toBe(0);
    expect(jan.bookings.map((b) => b.reference)).toEqual(["TF-0005"]);
    expect(jan.toCollect).toBe(2000);
    expect(jan.reviews.count).toBe(1);
  });

  it("gives zeros, not errors, for a month with no data (AC07)", () => {
    const empty = monthlyReport(data, "2026-06");
    expect(empty.enquiries.count).toBe(0);
    expect(empty.confirmed.rate).toBe(0);
    expect(empty.bookings).toEqual([]);
    expect(empty.byStatus.every((s) => s.share === 0)).toBe(true);
    expect(empty.reviews.average).toBeNull();
    expect(monthlyReport({}, "2026-06").topSaved).toEqual([]);
  });

  it("exports the bookings table as a styled Excel report form (AC08)", async () => {
    const jan = monthlyReport(data, "2027-01");
    const wb = buildReportWorkbook(ExcelJS, jan, new Date(2027, 0, 31, 9, 5));
    const back = new ExcelJS.Workbook();
    await back.xlsx.load(await wb.xlsx.writeBuffer());
    const ws = back.getWorksheet("January 2027");
    expect(ws.getCell("A1").value).toBe("THENFRAME CREATIVE");
    expect(ws.getCell("A5").value).toBe("MONTHLY BOOKINGS REPORT");
    expect(ws.getCell("C7").value).toBe("January 2027");
    expect(ws.getCell("G7").value).toBe("31 Jan 2027, 09:05");
    expect(ws.getRow(10).values.slice(1)).toEqual([
      "No.", "Shoot date", "Reference", "Couple", "Package", "Total (RM)", "Paid (RM)", "Balance (RM)", "Status",
    ]);
    expect(ws.getCell("A10").fill.fgColor.argb).toBe("FF6E1A16");
    expect(ws.getRow(11).values.slice(1)).toEqual([1, "2 Jan 2027", "TF-0005", 'Farah, "Faz"', "—", 2000, 0, 2000, "Booked"]);
    expect(ws.getCell("F11").numFmt).toBe("#,##0.00");
    expect(ws.getCell("D12").value).toBe("TOTAL");
    expect(ws.getCell("H12").value).toMatchObject({ formula: "SUM(H11:H11)", result: 2000 });
    expect(ws.getCell("A15").value).toBe("Prepared by:");
  });

  it("says so in the sheet when a month has no shoots (AC07, AC08)", async () => {
    const ws = buildReportWorkbook(ExcelJS, monthlyReport(data, "2026-06")).getWorksheet("June 2026");
    expect(ws.getCell("A11").value).toBe("No shoots in June 2026.");
    expect(ws.getCell("F12").value).toBe(0);
  });
});
