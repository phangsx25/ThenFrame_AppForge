// Date helpers for the enquiry calendar. Values are "YYYY-MM-DD" strings.
const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const localToday = () => isoDate(new Date());
export const parseDate = (value) => new Date(`${value}T00:00:00`);
export const longDate = (value) =>
  parseDate(value).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// Days shown for a month, starting on Monday; null fills the blank cells.
export function monthDays(year, month) {
  const first = new Date(year, month, 1);
  const blanks = (first.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  return [
    ...Array(blanks).fill(null),
    ...Array.from({ length: count }, (_, i) => isoDate(new Date(year, month, i + 1))),
  ];
}
