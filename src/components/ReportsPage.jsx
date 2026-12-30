import { useEffect, useMemo, useState } from "react";
import { Notice } from "./UI";
import { listEnquiries, formatRM } from "../lib/enquiries";
import { listAllReviews } from "../lib/reviews";
import { listSaveCounts } from "../lib/collectionSaves";
import { listCollections } from "../lib/gallery";
import { formatDay } from "../lib/overview";
import { buildReportWorkbook, monthKey, monthLabel, monthlyReport } from "../lib/reports";

// US17: a monthly report of enquiries, bookings, payments and reviews that the
// admin can print or export. The page sits behind the admin login, and every
// table it reads only lets the admin read it (row-level security).
export default function ReportsPage({ client, today = new Date() }) {
  const [month, setMonth] = useState(() => monthKey(today));
  const [data, setData] = useState({ enquiries: [], reviews: [], saves: {}, collections: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([
      listEnquiries(client),
      listAllReviews(client),
      listSaveCounts(client).catch(() => ({})),
      listCollections(client, true),
    ])
      .then(([enquiries, reviews, saves, collections]) => {
        if (alive) setData({ enquiries, reviews, saves, collections });
      })
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [client]);

  const r = useMemo(() => monthlyReport(data, month), [data, month]);
  const label = monthLabel(month);
  const show = (value) => (loading ? "—" : value);
  const change = r.enquiries.change;

  const [exporting, setExporting] = useState(false);

  async function exportExcel() {
    setExporting(true);
    setError("");
    try {
      // Loaded only when the admin exports, so the website stays light.
      const { default: ExcelJS } = await import("exceljs");
      const buffer = await buildReportWorkbook(ExcelJS, r).xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ThenFrame-bookings-report-${month}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(`The report couldn't be exported. ${e.message}`);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="report-page">
      <Notice error>{error}</Notice>
      <div className="report-toolbar">
        <label className="report-month">
          <span>Month</span>
          <input
            type="month"
            value={month}
            max={monthKey(today)}
            onChange={(e) => e.target.value && setMonth(e.target.value)}
          />
        </label>
        <div className="report-actions">
          <button type="button" className="button-outline small" onClick={() => window.print()}>
            Print
          </button>
          <button type="button" className="button-outline small" onClick={exportExcel} disabled={loading || exporting}>
            {exporting ? "Exporting…" : "Export Excel"}
          </button>
        </div>
      </div>
      <p className="report-title">ThenFrame studio report · {label}</p>

      <div className="stat-grid report-stats">
        <article>
          <span>Enquiries received</span>
          <strong>{show(r.enquiries.count)}</strong>
          <small>
            {change === 0 ? "Same as" : change > 0 ? `${change} more than` : `${-change} fewer than`} last month (
            {r.enquiries.lastMonth})
          </small>
        </article>
        <article>
          <span>Bookings confirmed</span>
          <strong>{show(r.confirmed.count)}</strong>
          <small>{r.confirmed.rate}% of this month's enquiries</small>
        </article>
        <article>
          <span>Payments collected</span>
          <strong className="stat-money">{show(formatRM(r.collected))}</strong>
          <small>On shoots this month</small>
        </article>
        <article>
          <span>Still to collect</span>
          <strong className="stat-money">{show(formatRM(r.toCollect))}</strong>
          <small>Balance on shoots this month</small>
        </article>
        <article>
          <span>Shoots delivered</span>
          <strong>{show(r.delivered)}</strong>
          <small>Drive link sent this month</small>
        </article>
      </div>

      <section className="dashboard-card">
        <h2>Bookings</h2>
        <p>Booked and completed shoots with a date in {label}.</p>
        {!loading && !r.bookings.length ? (
          <p className="overview-empty">No shoots in {label}.</p>
        ) : (
          <div className="table-scroll">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Couple</th>
                  <th>Package</th>
                  <th className="num">Total</th>
                  <th className="num">Paid</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {r.bookings.map((b) => (
                  <tr key={b.id}>
                    <td>{formatDay(b.date)}</td>
                    <td>
                      {b.couple} <small className="overview-ref">{b.reference}</small>
                    </td>
                    <td>{b.package}</td>
                    <td className="num">{formatRM(b.total)}</td>
                    <td className="num">{formatRM(b.paid)}</td>
                    <td>{b.status}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan={3}>
                    Total · {r.bookings.length} {r.bookings.length === 1 ? "booking" : "bookings"}
                  </th>
                  <th className="num">{formatRM(r.totals.total)}</th>
                  <th className="num">{formatRM(r.totals.paid)}</th>
                  <th>{formatRM(r.totals.balance)} to collect</th>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      <div className="admin-columns">
        <section className="dashboard-card">
          <h2>Enquiries by status</h2>
          <p>Enquiries received in {label}, by where they are now.</p>
          {!loading && !r.enquiries.count ? (
            <p className="overview-empty">No enquiries in {label}.</p>
          ) : (
            <ul className="report-status-list">
              {r.byStatus.map((s) => (
                <li key={s.status}>
                  <span>{s.label}</span>
                  <span className="report-bar" aria-hidden="true">
                    <span style={{ width: `${s.share}%` }} />
                  </span>
                  <strong>
                    {s.count} · {s.share}%
                  </strong>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dashboard-card">
          <h2>Reviews and saves</h2>
          {!loading && !r.reviews.count ? (
            <p className="overview-empty">No new reviews in {label}.</p>
          ) : (
            <ul className="report-facts">
              <li>
                <span>New reviews</span>
                <strong>{r.reviews.count}</strong>
              </li>
              <li>
                <span>Average rating</span>
                <strong>{r.reviews.average === null ? "—" : `${r.reviews.average.toFixed(1)} / 5`}</strong>
              </li>
              <li>
                <span>Shown on the website</span>
                <strong>{r.reviews.shown}</strong>
              </li>
              <li>
                <span>Hidden by the studio</span>
                <strong>{r.reviews.hidden}</strong>
              </li>
              <li>
                <span>Private</span>
                <strong>{r.reviews.private}</strong>
              </li>
            </ul>
          )}
          <h3 className="report-subhead">Most saved collections (all time)</h3>
          {!loading && !r.topSaved.length ? (
            <p className="overview-empty">No saved collections yet.</p>
          ) : (
            <ol className="report-top">
              {r.topSaved.map((c) => (
                <li key={c.id}>
                  <span>{c.title}</span>
                  <strong>
                    {c.saves} {c.saves === 1 ? "save" : "saves"}
                  </strong>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
