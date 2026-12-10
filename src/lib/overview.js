import { paymentSummary, requestedDate, sameDateBookings } from "./enquiries";

const LIST_SIZE = 5;

const isoDay = (date) => {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// "16 Jan 2027" for a "2027-01-16" date; empty when there is no date.
export function formatDay(value) {
  if (!value) return "";
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// "Akad + Sanding" from "Photography: Akad + Sanding (RM 2,000)".
export function packageName(text) {
  return String(text)
    .replace(/^[^:]*:\s*/, "")
    .replace(/\s*\(RM[^)]*\)\s*$/, "");
}

// What the studio needs to see first on the admin Overview: new enquiries
// waiting for a reply, the next booked shoots, money still to collect and
// work delivered this month.
export function studioOverview(enquiries, today = new Date()) {
  const todayIso = isoDay(today);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const newOnes = enquiries
    .filter((e) => e.status === "new")
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const upcoming = enquiries
    .filter((e) => e.status === "booked" && e.shoot_date && e.shoot_date >= todayIso)
    .sort((a, b) => a.shoot_date.localeCompare(b.shoot_date));
  const outstanding = enquiries
    .filter((e) => e.status === "booked")
    .reduce((sum, e) => sum + paymentSummary(e).balance, 0);
  const completedThisMonth = enquiries.filter(
    (e) => e.status === "completed" && e.delivered_at && new Date(e.delivered_at) >= monthStart,
  ).length;

  return {
    newCount: newOnes.length,
    upcomingCount: upcoming.length,
    nextShoot: upcoming[0]?.shoot_date || "",
    outstanding,
    completedThisMonth,
    needsReply: newOnes.slice(0, LIST_SIZE).map((e) => {
      const date = requestedDate(e);
      return { ...e, date, clash: sameDateBookings(enquiries, e, date).length > 0 };
    }),
    upcoming: upcoming.slice(0, LIST_SIZE).map((e) => ({ ...e, ...paymentSummary(e) })),
  };
}

// Published and draft heritage sections, for the Overview's heritage card.
export async function heritageCounts(client) {
  const { data, error } = await client.from("heritage_sections").select("published");
  if (error) throw error;
  const published = data.filter((row) => row.published).length;
  return { published, drafts: data.length - published };
}
