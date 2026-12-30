import { ENQUIRY_STATUSES, STATUS_LABELS, paymentSummary } from "./enquiries";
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

const WINE = "FF6E1A16";
const LINE = { style: "thin", color: { argb: "FFD9CFCB" } };
const BOX = { top: LINE, left: LINE, bottom: LINE, right: LINE };
const RM = '#,##0.00';

// "30 Dec 2026, 14:05" for when the report was made.
const stamp = (date) =>
  `${formatDay(monthOfDay(date))}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;

// The bookings table as a styled Excel sheet laid out like a printed studio
// report form (US17 AC08): a letterhead, the report period, the table with a
// totals row, and a "prepared by" line. ExcelJS is passed in so the page can
// load it only when the admin exports.
export function buildReportWorkbook(ExcelJS, report, generatedAt = new Date()) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ThenFrame Creative";
  wb.created = generatedAt;
  const ws = wb.addWorksheet(monthLabel(report.month), {
    pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.5, right: 0.5, top: 0.6, bottom: 0.6, header: 0.3, footer: 0.3 } },
    headerFooter: { oddFooter: "&LThenFrame Creative — Monthly Bookings Report&RPage &P of &N" },
    views: [{ showGridLines: false }],
  });
  ws.columns = [
    { key: "no", width: 6 },
    { key: "date", width: 14 },
    { key: "ref", width: 12 },
    { key: "couple", width: 26 },
    { key: "package", width: 30 },
    { key: "total", width: 14 },
    { key: "paid", width: 14 },
    { key: "balance", width: 14 },
    { key: "status", width: 13 },
  ];
  const last = "I";

  // Letterhead
  ws.mergeCells(`A1:${last}1`);
  Object.assign(ws.getCell("A1"), { value: "THENFRAME CREATIVE" });
  ws.getCell("A1").font = { name: "Calibri", size: 18, bold: true, color: { argb: WINE } };
  ws.mergeCells(`A2:${last}2`);
  ws.getCell("A2").value = "Wedding Photography & Videography Studio";
  ws.getCell("A2").font = { size: 10, italic: true, color: { argb: "FF7A6F6B" } };
  ws.getRow(3).height = 6;
  for (let c = 1; c <= 9; c += 1) ws.getRow(3).getCell(c).border = { bottom: { style: "medium", color: { argb: WINE } } };

  ws.mergeCells(`A5:${last}5`);
  ws.getCell("A5").value = "MONTHLY BOOKINGS REPORT";
  ws.getCell("A5").font = { size: 14, bold: true };
  ws.getCell("A5").alignment = { horizontal: "center" };

  const info = [
    ["Report period:", monthLabel(report.month), "Generated:", stamp(generatedAt)],
    ["Bookings:", `${report.bookings.length}`, "Currency:", "Malaysian Ringgit (RM)"],
  ];
  info.forEach(([l1, v1, l2, v2], i) => {
    const row = 7 + i;
    ws.getCell(`A${row}`).value = l1;
    ws.mergeCells(`A${row}:B${row}`);
    ws.getCell(`C${row}`).value = v1;
    ws.mergeCells(`C${row}:D${row}`);
    ws.getCell(`F${row}`).value = l2;
    ws.getCell(`G${row}`).value = v2;
    ws.mergeCells(`G${row}:${last}${row}`);
    for (const ref of [`A${row}`, `F${row}`]) ws.getCell(ref).font = { bold: true, color: { argb: "FF7A6F6B" } };
  });

  // Table
  const head = ws.getRow(10);
  head.values = ["No.", "Shoot date", "Reference", "Couple", "Package", "Total (RM)", "Paid (RM)", "Balance (RM)", "Status"];
  head.height = 22;
  head.eachCell((cell, col) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: WINE } };
    cell.alignment = { vertical: "middle", horizontal: col >= 6 && col <= 8 ? "right" : col === 1 ? "center" : "left", indent: col === 1 ? 0 : 1 };
    cell.border = BOX;
  });
  ws.views = [{ state: "frozen", ySplit: 10, showGridLines: false }];

  let r = 11;
  if (!report.bookings.length) {
    ws.mergeCells(`A${r}:${last}${r}`);
    ws.getCell(`A${r}`).value = `No shoots in ${monthLabel(report.month)}.`;
    ws.getCell(`A${r}`).font = { italic: true, color: { argb: "FF7A6F6B" } };
    ws.getCell(`A${r}`).alignment = { horizontal: "center" };
    ws.getCell(`A${r}`).border = BOX;
    r += 1;
  }
  report.bookings.forEach((b, i) => {
    const row = ws.getRow(r);
    row.values = [i + 1, formatDay(b.date), b.reference, b.couple, b.package, b.total, b.paid, b.balance, b.status];
    row.height = 20;
    row.eachCell({ includeEmpty: true }, (cell, col) => {
      cell.border = BOX;
      cell.alignment = { vertical: "middle", horizontal: col === 1 ? "center" : col >= 6 && col <= 8 ? "right" : "left", indent: col === 1 ? 0 : 1 };
      if (i % 2) cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8F3F1" } };
      if (col >= 6 && col <= 8) cell.numFmt = RM;
    });
    r += 1;
  });
  const first = 11;
  const lastData = r - 1;
  const total = ws.getRow(r);
  total.values = ["", "", "", "TOTAL", "", report.totals.total, report.totals.paid, report.totals.balance, ""];
  if (report.bookings.length) {
    ["F", "G", "H"].forEach((col, k) => {
      ws.getCell(`${col}${r}`).value = {
        formula: `SUM(${col}${first}:${col}${lastData})`,
        result: [report.totals.total, report.totals.paid, report.totals.balance][k],
      };
    });
  }
  total.height = 22;
  total.eachCell({ includeEmpty: true }, (cell, col) => {
    if (col > 9) return;
    cell.font = { bold: true };
    cell.alignment = { vertical: "middle", horizontal: col >= 6 && col <= 8 ? "right" : "left", indent: 1 };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEFE4E0" } };
    cell.border = { ...BOX, top: { style: "medium", color: { argb: WINE } } };
    if (col >= 6 && col <= 8) cell.numFmt = RM;
  });

  // Sign-off, as on a paper form
  r += 3;
  ws.getCell(`A${r}`).value = "Prepared by:";
  ws.getCell(`F${r}`).value = "Checked by:";
  r += 2;
  for (const [from, to] of [["A", "D"], ["F", last]]) {
    for (let c = from.charCodeAt(0); c <= to.charCodeAt(0); c += 1)
      ws.getCell(`${String.fromCharCode(c)}${r}`).border = { bottom: { style: "thin", color: { argb: "FF000000" } } };
  }
  r += 1;
  ws.getCell(`A${r}`).value = "Name / Signature / Date";
  ws.getCell(`F${r}`).value = "Name / Signature / Date";
  for (const ref of [`A${r}`, `F${r}`]) ws.getCell(ref).font = { size: 9, color: { argb: "FF7A6F6B" } };
  r += 2;
  ws.mergeCells(`A${r}:${last}${r}`);
  ws.getCell(`A${r}`).value =
    "Bookings are booked and completed shoots dated in the report period. Figures come from the ThenFrame booking system.";
  ws.getCell(`A${r}`).font = { size: 9, italic: true, color: { argb: "FF7A6F6B" } };

  ws.pageSetup.printArea = `A1:${last}${r}`;
  return wb;
}
