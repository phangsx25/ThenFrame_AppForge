import { useEffect, useMemo, useState } from "react";
import { Icon, Notice } from "./UI";
import { PAYMENT_LABELS, formatRM, listEnquiries } from "../lib/enquiries";
import { formatDay, heritageCounts, packageName, studioOverview } from "../lib/overview";

const two = (n) => String(n).padStart(2, "0");

// The studio's main dashboard: bookings first, then the portfolio and the
// heritage guide at a glance.
export default function AdminOverview({ client, collections, collectionsLoading, onGallery }) {
  const [enquiries, setEnquiries] = useState([]),
    [heritage, setHeritage] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([listEnquiries(client), heritageCounts(client).catch(() => null)])
      .then(([rows, counts]) => {
        if (!alive) return;
        setEnquiries(rows);
        setHeritage(counts);
      })
      .catch((e) => alive && setError(e.message || "The studio overview could not be loaded."))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [client]);

  const o = useMemo(() => studioOverview(enquiries), [enquiries]);
  const published = collections.filter((c) => c.visibility === "public").length;
  const latest = collections[0];
  const show = (value) => (loading ? "—" : value);

  return (
    <>
      <Notice error>{error}</Notice>
      <div className="stat-grid overview-stats">
        <article className={o.newCount ? "needs-action" : ""}>
          <span>New enquiries</span>
          <strong>{show(two(o.newCount))}</strong>
          <small>{o.newCount ? "Waiting for your reply" : "All caught up"}</small>
        </article>
        <article>
          <span>Upcoming shoots</span>
          <strong>{show(two(o.upcomingCount))}</strong>
          <small>{o.nextShoot ? `Next on ${formatDay(o.nextShoot)}` : "Nothing booked ahead"}</small>
        </article>
        <article>
          <span>Still to collect</span>
          <strong className="stat-money">{show(formatRM(o.outstanding))}</strong>
          <small>Balance on booked shoots</small>
        </article>
        <article>
          <span>Delivered this month</span>
          <strong>{show(two(o.completedThisMonth))}</strong>
          <small>Completed with a Drive link</small>
        </article>
      </div>

      <div className="admin-columns">
        <div>
          <section className="dashboard-card">
            <div className="section-heading">
              <div>
                <h2>Needs your attention</h2>
                <p>New enquiries, newest first. Reply on WhatsApp, then confirm or decline.</p>
              </div>
              <a className="button-outline small" href="#/booking">
                Open bookings
                <Icon name="arrow" size={14} />
              </a>
            </div>
            {loading ? (
              <p role="status">Loading enquiries…</p>
            ) : !o.needsReply.length ? (
              <p className="overview-empty">All caught up. No new enquiries.</p>
            ) : (
              <ul className="overview-list">
                {o.needsReply.map((e) => (
                  <li key={e.id}>
                    <div className="overview-main">
                      <strong>
                        <span className="overview-ref">{e.reference}</span> {e.name}
                      </strong>
                      <small>
                        {[e.event_type, e.date && formatDay(e.date), e.packages.map(packageName).join(" + ") || e.service_type]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                    </div>
                    <div className="overview-side">
                      {e.clash && <span className="pill overview-clash">Date already booked</span>}
                      {e.estimated_total != null && <b>{formatRM(e.estimated_total)}</b>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="dashboard-card">
            <div className="section-heading">
              <div>
                <h2>Upcoming shoots</h2>
                <p>Booked shoots in date order, with what is still to collect.</p>
              </div>
            </div>
            {loading ? (
              <p role="status">Loading shoots…</p>
            ) : !o.upcoming.length ? (
              <p className="overview-empty">No shoots booked ahead yet.</p>
            ) : (
              <ul className="overview-list">
                {o.upcoming.map((e) => {
                  const [, m, d] = e.shoot_date.split("-");
                  const month = new Date(2000, Number(m) - 1, 1).toLocaleDateString("en-GB", { month: "short" });
                  return (
                    <li key={e.id}>
                      <span className="overview-date" aria-label={formatDay(e.shoot_date)}>
                        <b>{d}</b>
                        {month}
                      </span>
                      <div className="overview-main">
                        <strong>
                          <span className="overview-ref">{e.reference}</span> {e.name}
                        </strong>
                        <small>{[e.event_type, e.venue].filter(Boolean).join(" · ")}</small>
                      </div>
                      <div className="overview-side">
                        <span className={`overview-pay ${e.payment_status}`}>
                          {PAYMENT_LABELS[e.payment_status] || "Unpaid"}
                        </span>
                        {e.balance > 0 && <small>{formatRM(e.balance)} to collect</small>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside>
          <section className="dashboard-card">
            <h2>Quick actions</h2>
            <div className="overview-actions">
              <a href="#/booking">
                <Icon name="grid" size={16} />
                Manage bookings
              </a>
              <button type="button" onClick={onGallery}>
                <Icon name="photo" size={16} />
                Manage gallery
              </button>
              <a href="#/heritage">
                <Icon name="eye" size={16} />
                View heritage guide
              </a>
              <a href="#/">
                <Icon name="arrow" size={16} />
                View website
              </a>
            </div>
          </section>

          <section className="dashboard-card">
            <h2>Portfolio</h2>
            <dl className="overview-facts">
              <div>
                <dt>Public collections</dt>
                <dd>{collectionsLoading ? "—" : published}</dd>
              </div>
              <div>
                <dt>Private collections</dt>
                <dd>{collectionsLoading ? "—" : collections.length - published}</dd>
              </div>
              <div>
                <dt>Latest</dt>
                <dd title={latest?.title}>{collectionsLoading ? "—" : latest?.title || "None yet"}</dd>
              </div>
            </dl>
          </section>

          <section className="dashboard-card">
            <h2>Heritage guide</h2>
            <dl className="overview-facts">
              <div>
                <dt>Published sections</dt>
                <dd>{heritage ? heritage.published : "—"}</dd>
              </div>
              <div>
                <dt>Drafts</dt>
                <dd>{heritage ? heritage.drafts : "—"}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </>
  );
}
