import { ENQUIRY_STATUSES, STATUS_LABELS, paymentSummary } from "./enquiries";
import { packageName } from "./overview";
import { reviewVisibility } from "./reviews";

// US17: the monthly studio report. Every figure is worked out here from the
// enquiries, reviews and save-count rows, never typed in by the admin.

const pad = (n) => String(n).padStart(2, "0");

// "2026-12" for a Date, in the admin's own time zone.
export function monthKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

// The month before "2027-01" is "2026-12".
export function previousMonth(key) {
  const [y, m] = key.split("-").map(Number);
  return monthKey(new Date(y, m - 2, 1));
}

// "December 2026" for "2026-12".
export function monthLabel(key) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

// Which month a value falls in. A plain date ("2026-12-31") is read as it is;
// a timestamp is read in the admin's time zone, so 31 Dec 23:30 in Kuala
// Lumpur stays in December.
export function monthOf(value) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value.slice(0, 7);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : monthKey(date);
}

const share = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

export function monthlyReport({ enquiries = [], reviews = [], saves = {}, collections = [] }, month) {
  const received = enquiries.filter((e) => monthOf(e.created_at) === month);
  const lastMonth = enquiries.filter((e) => monthOf(e.created_at) === previousMonth(month)).length;
  const confirmed = received.filter((e) => e.status === "booked" || e.status === "completed").length;

  // Bookings are counted in the month of their shoot date.
  const bookings = enquiries
    .filter((e) => (e.status === "booked" || e.status === "completed") && monthOf(e.shoot_date) === month)
    .sort((a, b) => a.shoot_date.localeCompare(b.shoot_date) || String(a.reference).localeCompare(String(b.reference)))
    .map((e) => {
      const pay = paymentSummary(e);
      return {
        id: e.id,
        reference: e.reference,
        date: e.shoot_date,
        couple: e.name,
        package: (e.packages || []).map(packageName).join(" + ") || "—",
        total: pay.total,
        paid: pay.received,
        balance: pay.balance,
        status: STATUS_LABELS[e.status],
      };
    });
  const totals = bookings.reduce(
    (sum, b) => ({ total: sum.total + b.total, paid: sum.paid + b.paid, balance: sum.balance + b.balance }),
    { total: 0, paid: 0, balance: 0 },
  );

  const byStatus = ENQUIRY_STATUSES.map((status) => {
    const count = received.filter((e) => e.status === status).length;
    return { status, label: STATUS_LABELS[status], count, share: share(count, received.length) };
  });

  const monthReviews = reviews.filter((r) => !r.is_example && monthOf(r.created_at) === month);
  const ratingTotal = monthReviews.reduce((sum, r) => sum + Number(r.rating || 0), 0);
  const visibility = monthReviews.map(reviewVisibility);

  // Save counts are running totals with no date, so these are all-time.
  const titles = new Map(collections.map((c) => [c.id, c.title]));
  const topSaved = Object.entries(saves)
    .filter(([id, count]) => count > 0 && titles.has(id))
    .sort((a, b) => b[1] - a[1] || titles.get(a[0]).localeCompare(titles.get(b[0])))
    .slice(0, 3)
    .map(([id, count]) => ({ id, title: titles.get(id), saves: count }));

  return {
    month,
    enquiries: { count: received.length, lastMonth, change: received.length - lastMonth },
    confirmed: { count: confirmed, rate: share(confirmed, received.length) },
    collected: totals.paid,
    toCollect: totals.balance,
    delivered: enquiries.filter((e) => monthOf(e.delivered_at) === month).length,
    bookings,
    totals,
    byStatus,
    reviews: {
      count: monthReviews.length,
      average: monthReviews.length ? Math.round((ratingTotal / monthReviews.length) * 10) / 10 : null,
      shown: visibility.filter((v) => v === "Public").length,
      hidden: visibility.filter((v) => v === "Hidden").length,
      private: visibility.filter((v) => v === "Private").length,
    },
    topSaved,
  };
}

const csvCell = (value) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// The bookings table as CSV, with a totals row (US17 AC08).
export function bookingsCsv(report) {
  const rows = [
    ["Date", "Reference", "Couple", "Package", "Total (RM)", "Paid (RM)", "Balance (RM)", "Status"],
    ...report.bookings.map((b) => [b.date, b.reference, b.couple, b.package, b.total, b.paid, b.balance, b.status]),
    ["Total", "", `${report.bookings.length} bookings`, "", report.totals.total, report.totals.paid, report.totals.balance, ""],
  ];
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}
