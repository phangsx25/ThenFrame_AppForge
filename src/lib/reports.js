import { ENQUIRY_STATUSES, PAYMENT_LABELS, STATUS_LABELS, paymentStatusFor, paymentSummary } from "./enquiries";
import { formatDay, packageName } from "./overview";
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

// "2026-12-28" for a timestamp, in the admin's time zone.
function monthOfDay(value) {
  const date = new Date(value);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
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
        eventType: e.event_type || "",
        venue: e.venue || "",
        package: (e.packages || []).map(packageName).join(" + ") || "—",
        addOns: (e.add_ons || []).map(packageName).join(" + "),
        payment: PAYMENT_LABELS[paymentStatusFor(pay.total, pay.received)],
        delivered: e.delivered_at ? monthOfDay(e.delivered_at) : "",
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
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// Amounts as plain numbers with 2 decimals, so Excel can add them up.
const money = (amount) => Number(amount || 0).toFixed(2);

// "30 Dec 2026, 14:05" for when the report was made.
const stamp = (date) =>
  `${formatDay(monthOfDay(date))}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;

// The whole report as one CSV file (US17 AC08): a title block, the summary,
// the bookings table with totals, enquiries by status and reviews. It starts
// with a byte-order mark so Excel reads "—" and other characters correctly.
export function reportCsv(report, generatedAt = new Date()) {
  const b = report.bookings;
  const rows = [
    ["ThenFrame Creative — Monthly Studio Report"],
    ["Report period", monthLabel(report.month)],
    ["Generated", stamp(generatedAt)],
    ["Amounts", "Malaysian Ringgit (RM)"],
    [],
    ["SUMMARY"],
    ["Measure", "Value", "Notes"],
    ["Enquiries received", report.enquiries.count, `Last month: ${report.enquiries.lastMonth}`],
    ["Bookings confirmed", report.confirmed.count, `${report.confirmed.rate}% of enquiries received this month`],
    ["Payments collected (RM)", money(report.collected), "Received on shoots dated this month"],
    ["Still to collect (RM)", money(report.toCollect), "Balance on shoots dated this month"],
    ["Shoots delivered", report.delivered, "Drive link sent this month"],
    [],
    ["BOOKINGS"],
    ["No.", "Shoot date", "Reference", "Couple", "Event", "Venue", "Package", "Add-ons", "Total (RM)", "Paid (RM)", "Balance (RM)", "Payment", "Status", "Delivered"],
    ...b.map((x, i) => [
      i + 1,
      formatDay(x.date),
      x.reference,
      x.couple,
      x.eventType,
      x.venue,
      x.package,
      x.addOns,
      money(x.total),
      money(x.paid),
      money(x.balance),
      x.payment,
      x.status,
      x.delivered ? formatDay(x.delivered) : "",
    ]),
    b.length
      ? ["", "", "", `Total (${b.length} ${b.length === 1 ? "booking" : "bookings"})`, "", "", "", "", money(report.totals.total), money(report.totals.paid), money(report.totals.balance), "", "", ""]
      : ["", "No shoots this month"],
    [],
    ["ENQUIRIES BY STATUS"],
    ["Status", "Count", "Share (%)"],
    ...report.byStatus.map((s) => [s.label, s.count, s.share]),
    ["Total", report.enquiries.count, report.enquiries.count ? 100 : 0],
    [],
    ["REVIEWS"],
    ["Measure", "Value"],
    ["New reviews", report.reviews.count],
    ["Average rating (out of 5)", report.reviews.average === null ? "—" : report.reviews.average.toFixed(1)],
    ["Shown on the website", report.reviews.shown],
    ["Hidden by the studio", report.reviews.hidden],
    ["Private", report.reviews.private],
    [],
    ["MOST SAVED COLLECTIONS (ALL TIME)"],
    ["Rank", "Collection", "Saves"],
    ...(report.topSaved.length ? report.topSaved.map((c, i) => [i + 1, c.title, c.saves]) : [["", "No saved collections yet"]]),
    [],
    ["Figures come from the ThenFrame booking system. Example reviews are not counted."],
  ];
  return "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}
