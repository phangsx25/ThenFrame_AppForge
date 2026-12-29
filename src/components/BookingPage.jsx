import { useEffect, useMemo, useRef, useState } from "react";
import { DatePicker } from "./DatePicker";
import { Icon, Modal, Notice } from "./UI";
import { listCollections } from "../lib/gallery";
import {
  PAYMENT_LABELS,
  STAGES,
  STATUS_LABELS,
  changeShootDate,
  confirmationMessage,
  estimateDifference,
  formatRM,
  depositFor,
  markMessageSent,
  reminderMessage,
  sameNumberEnquiries,
  stageOf,
  listEnquiries,
  paymentPreview,
  paymentSummary,
  requestedDate,
  sameDateBookings,
  studioReplyMessage,
  updateEnquiry,
  updatePayment,
} from "../lib/enquiries";
import { albumLink, customerWhatsappLink } from "../lib/site";
import { createFeedbackLink, feedbackLink, feedbackMessage, feedbackState } from "../lib/reviews";

// Sprint 4: "Send WhatsApp ▾" groups the messages for a booking. It opens on
// hover with a mouse and on a tap or click (phones have no hover), and closes
// with Escape, on leaving it, or on a click outside.
function WhatsAppMenu({ items }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (event.type === "keydown" ? event.key === "Escape" : !box.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div
      className="wa-menu"
      ref={box}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="button-outline small"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="whatsapp" size={14} />
        Send WhatsApp ▾
      </button>
      {open && (
        <div className="wa-menu-list" role="menu">
          {items.map((item) => (
            <a
              key={item.label}
              role="menuitem"
              href={item.href}
              target="_blank"
              rel="noreferrer"
              onClick={() => {
                item.onClick?.();
                setOpen(false);
              }}
            >
              {item.label}
              {item.hint && <small>{item.hint}</small>}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function formatDate(value) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function firstName(name) {
  return String(name || "").trim().split(" ")[0] || "there";
}

// Studio booking management (US06): new -> booked -> completed, or declined.
export default function BookingPage({ client }) {
  const [enquiries, setEnquiries] = useState([]);
  const [albums, setAlbums] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("new");
  // { kind: "book" | "deliver" | "payment" | "date" | "dateSaved" | "undo", enquiry }
  const [dialog, setDialog] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [shootDate, setShootDate] = useState("");
  const [notes, setNotes] = useState("");
  const [driveLink, setDriveLink] = useState("");
  const [payment, setPayment] = useState({ totalPrice: "", received: 0, addPayment: "", priceNote: "" });
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let alive = true;
    Promise.all([listEnquiries(client), listCollections(client, true)])
      .then(([rows, collections]) => {
        if (!alive) return;
        setEnquiries(rows);
        setAlbums(Object.fromEntries(collections.map((c) => [c.id, c])));
      })
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [client, refresh]);

  const counts = useMemo(() => {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const stages = Object.fromEntries(STAGES.map((st) => [st.key, 0]));
    for (const e of enquiries) if (stages[stageOf(e)] !== undefined) stages[stageOf(e)] += 1;
    return {
      stages,
      new: enquiries.filter((e) => e.status === "new").length,
      booked: enquiries.filter((e) => e.status === "booked").length,
      completed: enquiries.filter((e) => e.status === "completed").length,
      month: enquiries.filter((e) => new Date(e.created_at) >= monthStart).length,
      // Revenue is money earned: completed shoots, which are always paid in full.
      revenue: enquiries
        .filter((e) => e.status === "completed")
        .reduce((sum, e) => sum + paymentSummary(e).received, 0),
      deposits: enquiries
        .filter((e) => e.status === "booked")
        .reduce((sum, e) => sum + paymentSummary(e).received, 0),
      balance: enquiries
        .filter((e) => e.status === "booked")
        .reduce((sum, e) => sum + paymentSummary(e).balance, 0),
    };
  }, [enquiries]);

  const shown = enquiries.filter((e) => stageOf(e) === filter);
  const stage = STAGES.find((st) => st.key === filter);
  // Days other bookings hold, for the Change date calendar.
  const bookedDays =
    dialog?.kind === "date"
      ? enquiries
          .filter((e) => e.id !== dialog.enquiry.id && ["booked", "completed"].includes(e.status) && e.shoot_date)
          .map((e) => e.shoot_date)
      : [];
  const dateClash = dialog?.kind === "date" && newDate ? sameDateBookings(enquiries, dialog.enquiry, newDate) : [];
  const clash = dialog?.kind === "book" ? sameDateBookings(enquiries, dialog.enquiry, shootDate) : [];
  // The customer chooses one date; older enquiries without a readable date
  // let the admin type it in.
  const fixedDate = dialog?.kind === "book" ? requestedDate(dialog.enquiry) : "";

  function open(kind, enquiry) {
    setError("");
    setMessage("");
    setShootDate(enquiry.shoot_date || requestedDate(enquiry));
    setNotes(enquiry.booking_notes || "");
    setDriveLink(enquiry.drive_link || "");
    setPayment({
      totalPrice: enquiry.total_price ?? enquiry.estimated_total ?? "",
      received: paymentSummary(enquiry).received,
      addPayment: "",
      priceNote: enquiry.price_note || "",
    });
    setNewDate("");
    setDialog({ kind, enquiry });
  }

  async function savePayment(enquiry) {
    setBusy(true);
    setError("");
    try {
      const updated = await updatePayment(client, enquiry, payment);
      setEnquiries((list) => list.map((e) => (e.id === updated.id ? updated : e)));
      setMessage(`Payment for ${updated.reference} saved.`);
      setDialog(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // Sprint 4: the admin records money as it comes in; the status and what is
  // left to collect are worked out from the amounts, never chosen by hand.
  const preview = paymentPreview(payment);
  const already = paymentPreview({ ...payment, addPayment: "" });
  const deposit = dialog ? depositFor(dialog.enquiry) : 0;
  const adding = String(payment.addPayment ?? "").trim() !== "";
  const fill = (amount) => setPayment({ ...payment, addPayment: String(amount) });
  const paymentFields = (
    <>
      <div className="payment-grid">
        <label>
          Total price (RM)
          <input
            inputMode="decimal"
            value={payment.totalPrice}
            onChange={(e) => setPayment({ ...payment, totalPrice: e.target.value })}
            placeholder="e.g. 2000"
          />
        </label>
        <div>
          <span className="payment-label">Received so far</span>
          <strong className="payment-received">{formatRM(payment.received)}</strong>
        </div>
      </div>
      {dialog?.enquiry?.estimated_total != null && (
        <p className="muted">Customer’s estimate: {formatRM(dialog.enquiry.estimated_total)}</p>
      )}
      {(() => {
        const diff = estimateDifference(payment.totalPrice, dialog?.enquiry?.estimated_total);
        return diff === null ? null : (
          <p className={`price-diff ${diff < 0 ? "down" : "up"}`}>
            {diff < 0 ? "−" : "+"}
            {formatRM(Math.abs(diff))} from the estimate
          </p>
        );
      })()}
      <label>
        Price note (only the studio sees this)
        <input
          value={payment.priceNote}
          maxLength={300}
          onChange={(e) => setPayment({ ...payment, priceNote: e.target.value })}
          placeholder="e.g. Returning customer, RM 200 off"
        />
      </label>
      <div className="payment-box" aria-live="polite">
        <div>
          <span className="payment-label">Remaining</span>
          <strong className="payment-remaining">
            {already.remaining === null ? "—" : formatRM(already.remaining)}
          </strong>
        </div>
        <span className={`payment-chip ${already.status}`}>{PAYMENT_LABELS[already.status]}</span>
      </div>
      {already.remaining === 0 ? (
        <p className="muted">Nothing left to collect.</p>
      ) : (
        <>
          <label>
            Add a payment (RM)
            <input
              inputMode="decimal"
              value={payment.addPayment}
              onChange={(e) => setPayment({ ...payment, addPayment: e.target.value })}
              placeholder={`e.g. ${deposit}`}
              aria-invalid={Boolean(preview.error) || undefined}
            />
          </label>
          {already.remaining !== null && (
            <div className="quick-pay">
              {payment.received === 0 && deposit < already.remaining && (
                <button type="button" className="button-outline small" onClick={() => fill(deposit)}>
                  Deposit {formatRM(deposit)}
                </button>
              )}
              <button type="button" className="button-outline small" onClick={() => fill(already.remaining)}>
                Full balance {formatRM(already.remaining)}
              </button>
            </div>
          )}
        </>
      )}
      {preview.error ? (
        <p className="payment-error" role="alert">
          {preview.error}
        </p>
      ) : (
        adding &&
        preview.remaining !== null && (
          <p className="payment-after">
            After saving: <strong>{formatRM(preview.remaining)}</strong> left
            <span className={`payment-chip ${preview.status}`}>{PAYMENT_LABELS[preview.status]}</span>
          </p>
        )
      )}
    </>
  );

  // Shown on new enquiries whose date is already taken by a booking.
  function dateTaken(e) {
    if (e.status !== "new") return [];
    return sameDateBookings(enquiries, e, requestedDate(e));
  }

  async function change(enquiry, next, details) {
    setBusy(true);
    setError("");
    try {
      const updated = await updateEnquiry(client, enquiry, next, details);
      setEnquiries((list) => list.map((e) => (e.id === updated.id ? updated : e)));
      setMessage(`${updated.reference} is now ${STATUS_LABELS[updated.status]}.`);
      setDialog(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function replyLink(e) {
    return customerWhatsappLink(
      e.phone,
      studioReplyMessage(e, formatDate),
    );
  }

  async function noteSent(e, kind) {
    try {
      const updated = await markMessageSent(client, e, kind);
      setEnquiries((list) => list.map((x) => (x.id === updated.id ? updated : x)));
    } catch {
      // The message still opens in WhatsApp; only the "last sent" time is missed.
    }
  }

  const confirmationItem = (e) => ({
    label: "Send confirmation",
    hint: "Date, package, deposit and balance",
    href: customerWhatsappLink(e.phone, confirmationMessage(e, formatDate)),
    onClick: () => noteSent(e, "confirmation"),
  });
  const reminderItem = (e) => ({
    label: "Send reminder",
    hint: "Shoot date and balance due 7 days before",
    href: customerWhatsappLink(e.phone, reminderMessage(e, formatDate)),
    onClick: () => noteSent(e, "reminder"),
  });
  const replyItem = (e) => ({ label: "Reply", hint: "Open the chat", href: replyLink(e) });

  // Undo booking: ask first when money was already recorded.
  function undoBooking(e) {
    if (paymentSummary(e).received > 0) open("undo", e);
    else change(e, "new");
  }

  async function saveNewDate(enquiry) {
    setBusy(true);
    setError("");
    try {
      const updated = await changeShootDate(client, enquiry, newDate);
      setEnquiries((list) => list.map((e) => (e.id === updated.id ? updated : e)));
      setDialog({ kind: "dateSaved", enquiry: updated, from: enquiry.shoot_date });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  // US11: each booking gets a personal link that works once and expires
  // after 30 days. Sending again replaces it with a new link.
  async function newFeedbackLink(e) {
    const token = await createFeedbackLink(client, e.id);
    const sentAt = new Date().toISOString();
    setEnquiries((list) =>
      list.map((x) => (x.id === e.id ? { ...x, feedback_token: token, feedback_sent_at: sentAt } : x)),
    );
    return feedbackLink(token);
  }

  async function sendFeedbackLink(e) {
    setError("");
    setMessage("");
    // Open the tab first so the browser does not block it as a pop-up.
    const tab = window.open("", "_blank");
    try {
      const link = await newFeedbackLink(e);
      const url = customerWhatsappLink(e.phone, feedbackMessage(e.name, link));
      if (tab) tab.location.href = url;
      else window.open(url, "_blank");
      setMessage(`Feedback link for ${e.reference} sent. It works for 30 days.`);
    } catch (err) {
      tab?.close();
      setError(err.message);
    }
  }

  async function copyFeedbackLink(e) {
    setError("");
    setMessage("");
    let link = "";
    try {
      link = await newFeedbackLink(e);
      await navigator.clipboard.writeText(link);
      setMessage(`Feedback link for ${e.reference} copied. It works for 30 days.`);
    } catch (err) {
      setError(link ? `Copy this link: ${link}` : err.message);
    }
  }

  function photosLink(e) {
    return customerWhatsappLink(
      e.phone,
      `Hi ${firstName(e.name)}, here are your photos from ThenFrame (${e.reference}): ${e.drive_link}`,
    );
  }

  return (
    <>
      <div className="stat-grid">
        <article>
          <span>Needs follow-up</span>
          <strong>{loading ? "—" : String(counts.new).padStart(2, "0")}</strong>
          <small>New enquiries</small>
        </article>
        <article>
          <span>Booked</span>
          <strong>{loading ? "—" : String(counts.booked).padStart(2, "0")}</strong>
          <small>Upcoming shoots</small>
        </article>
        <article>
          <span>Completed</span>
          <strong>{loading ? "—" : String(counts.completed).padStart(2, "0")}</strong>
          <small>Photos delivered</small>
        </article>
        <article>
          <span>This month</span>
          <strong>{loading ? "—" : String(counts.month).padStart(2, "0")}</strong>
          <small>Enquiries received</small>
        </article>
      </div>
      <div className="stat-grid stat-grid-money">
        <article>
          <span>Total revenue</span>
          <strong>{loading ? "—" : formatRM(counts.revenue)}</strong>
          <small>Completed shoots, paid in full</small>
        </article>
        <article>
          <span>Deposits received</span>
          <strong>{loading ? "—" : formatRM(counts.deposits)}</strong>
          <small>Paid upfront for upcoming shoots</small>
        </article>
        <article>
          <span>Balance to collect</span>
          <strong>{loading ? "—" : formatRM(counts.balance)}</strong>
          <small>Still owed on upcoming booked shoots</small>
        </article>
      </div>

      <section className="dashboard-card">
        <div className="section-heading">
          <div>
            <h2>Booking enquiries</h2>
            <p>Reply on WhatsApp, then confirm the booking and deliver the photos.</p>
          </div>
          <button
            className="button-outline small"
            disabled={loading}
            onClick={() => {
              setLoading(true);
              setRefresh((n) => n + 1);
            }}
          >
            <Icon name="refresh" size={14} />
            Refresh
          </button>
        </div>
        <div className="stage-tabs" role="group" aria-label="Booking stages">
          {STAGES.map((st) => (
            <button
              key={st.key}
              type="button"
              className={filter === st.key ? "active" : ""}
              aria-pressed={filter === st.key}
              onClick={() => setFilter(st.key)}
            >
              {st.label}
              <span className="stage-count">{loading ? "–" : counts.stages[st.key]}</span>
            </button>
          ))}
        </div>
        <p className="stage-help">
          <strong>{stage.label}</strong> — {stage.help}
        </p>
        <Notice>{message}</Notice>
        {!dialog && <Notice error>{error}</Notice>}
        {loading ? (
          <p role="status">Loading enquiries…</p>
        ) : !shown.length ? (
          <div className="empty-state">
            <Icon name="grid" size={28} />
            <h3>Nothing in {stage.label} right now.</h3>
            <p>{filter === "new" ? "New enquiries from the website will appear here." : "Bookings move here as their stage changes."}</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="enquiry-table">
              <thead>
                <tr>
                  <th>Enquiry</th>
                  <th>Event</th>
                  <th>Albums they like</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <strong>{e.name}</strong>
                      <small>
                        {e.reference} · {e.phone}
                      </small>
                      <small>{e.email}</small>
                      {sameNumberEnquiries(enquiries, e).length > 0 && (
                        <small className="enquiry-clash">
                          Same number as {sameNumberEnquiries(enquiries, e).map((x) => x.reference).join(", ")}
                        </small>
                      )}
                      {e.message && <small className="enquiry-message">“{e.message}”</small>}
                    </td>
                    <td>
                      <strong>{e.event_type}</strong>
                      {e.service_type && <small>{e.service_type}</small>}
                      {e.packages?.length > 0 && <small className="enquiry-package">{e.packages.join(" · ")}</small>}
                      {e.add_ons?.length > 0 && <small>Add-ons: {e.add_ons.join(", ")}</small>}
                      {e.estimated_total != null && <small>Estimate: {formatRM(e.estimated_total)}</small>}
                      <small>{requestedDate(e) ? formatDate(requestedDate(e)) : e.event_dates}</small>
                      <small>{e.venue}</small>
                      {dateTaken(e).length > 0 && (
                        <small className="enquiry-clash">
                          Date already booked: {dateTaken(e).map((c) => c.reference).join(", ")}
                        </small>
                      )}
                    </td>
                    <td>
                      {e.reference_albums?.length ? (
                        <ul className="enquiry-albums">
                          {e.reference_albums.map((id) => (
                            <li key={id}>
                              <a href={albumLink(id)} target="_blank" rel="noreferrer">
                                {albums[id]?.title || "Album no longer available"}
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <span className={`pill enquiry-status ${e.status}`}>
                        {STATUS_LABELS[e.status]}
                      </span>
                      {e.shoot_date && <small>Shoot: {formatDate(e.shoot_date)}</small>}
                      {e.booking_notes && <small>{e.booking_notes}</small>}
                      {e.confirmation_sent_at && <small>Confirmation sent {formatDate(e.confirmation_sent_at.slice(0, 10))}</small>}
                      {e.reminder_sent_at && <small>Reminder sent {formatDate(e.reminder_sent_at.slice(0, 10))}</small>}
                      {["booked", "completed"].includes(e.status) && (
                        <small className={`enquiry-payment ${e.payment_status}`}>
                          {PAYMENT_LABELS[e.payment_status] || "Unpaid"}
                          {e.total_price != null &&
                            ` · ${formatRM(e.total_price)} · Balance ${formatRM(paymentSummary(e).balance)}`}
                        </small>
                      )}
                    </td>
                    <td className="enquiry-actions">
                      <div className="row-actions">
                        {stageOf(e) === "new" && (
                          <>
                            <a className="button-outline small" href={replyLink(e)} target="_blank" rel="noreferrer">
                              <Icon name="whatsapp" size={14} />
                              Reply on WhatsApp
                            </a>
                            <button className="small" disabled={busy} onClick={() => open("book", e)}>
                              Confirm booking
                            </button>
                            <button className="button-outline small button-danger" disabled={busy} onClick={() => change(e, "declined")}>
                              Decline
                            </button>
                          </>
                        )}
                        {stageOf(e) === "waiting" && (
                          <>
                            <button className="small" disabled={busy} onClick={() => open("payment", e)}>
                              Update payment
                            </button>
                            <WhatsAppMenu items={[confirmationItem(e), reminderItem(e), replyItem(e)]} />
                            <button className="button-outline small" disabled={busy} onClick={() => open("date", e)}>
                              Change date
                            </button>
                            <button className="button-outline small button-danger" disabled={busy} onClick={() => undoBooking(e)}>
                              Undo booking
                            </button>
                          </>
                        )}
                        {stageOf(e) === "ready" && (
                          <>
                            <button className="small" disabled={busy} onClick={() => open("deliver", e)}>
                              Mark as delivered
                            </button>
                            <WhatsAppMenu items={[reminderItem(e), replyItem(e)]} />
                            <button className="button-outline small" disabled={busy} onClick={() => open("date", e)}>
                              Change date
                            </button>
                            <button className="button-outline small" disabled={busy} onClick={() => open("payment", e)}>
                              Update payment
                            </button>
                            <button className="button-outline small button-danger" disabled={busy} onClick={() => undoBooking(e)}>
                              Undo booking
                            </button>
                          </>
                        )}
                        {stageOf(e) === "completed" && (
                          <>
                            {feedbackState(e).key === "reviewed" ? (
                              <small className="feedback-state reviewed">✓ Reviewed</small>
                            ) : (
                              <>
                                <button type="button" className="small" onClick={() => sendFeedbackLink(e)}>
                                  {e.feedback_sent_at ? "Send new feedback link" : "Send feedback link"}
                                </button>
                                <button type="button" className="button-outline small" onClick={() => copyFeedbackLink(e)}>
                                  Copy link
                                </button>
                              </>
                            )}
                            <a className="button-outline small" href={replyLink(e)} target="_blank" rel="noreferrer">
                              <Icon name="whatsapp" size={14} />
                              Reply on WhatsApp
                            </a>
                            <a className="button-outline small" href={photosLink(e)} target="_blank" rel="noreferrer">
                              Resend photos link
                            </a>
                            <a className="button-outline small" href={e.drive_link} target="_blank" rel="noreferrer">
                              Open Drive folder
                            </a>
                            {feedbackState(e).key !== "reviewed" && feedbackState(e).label && (
                              <small className={`feedback-state ${feedbackState(e).key}`}>{feedbackState(e).label}</small>
                            )}
                          </>
                        )}
                        {stageOf(e) === "declined" && (
                          <>
                            <a className="button-outline small" href={replyLink(e)} target="_blank" rel="noreferrer">
                              <Icon name="whatsapp" size={14} />
                              Reply on WhatsApp
                            </a>
                            <button className="button-outline small button-danger" disabled={busy} onClick={() => change(e, "new")}>
                              Undo decline
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {dialog?.kind === "book" && (
        <Modal title={`Confirm booking · ${dialog.enquiry.reference}`} onClose={() => setDialog(null)}>
          <form
            className="stack-form"
            onSubmit={(event) => {
              event.preventDefault();
              change(dialog.enquiry, "booked", { shootDate, notes, ...payment });
            }}
          >
            {fixedDate ? (
              <p>
                {dialog.enquiry.name}’s event date: <strong>{formatDate(fixedDate)}</strong>
              </p>
            ) : (
              <>
                <p>
                  {dialog.enquiry.name} asked for: <strong>{dialog.enquiry.event_dates}</strong>
                </p>
                <label>
                  Shoot date *
                  <input type="date" value={shootDate} onChange={(e) => setShootDate(e.target.value)} required />
                </label>
              </>
            )}
            {clash.length > 0 && (
              <Notice error>
                This date is already booked: {clash.map((c) => `${c.reference} (${c.name})`).join(", ")}.
                Confirm only if the studio can cover both, otherwise decline this enquiry.
              </Notice>
            )}
            <label>
              Package and notes
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Reception, full day, 1 videographer"
              />
            </label>
            {dialog.enquiry.packages?.length > 0 && (
              <p className="muted">
                Customer chose: {dialog.enquiry.packages.join(" · ")}
                {dialog.enquiry.add_ons?.length > 0 && ` + ${dialog.enquiry.add_ons.join(", ")}`}. The total
                starts from their estimate; change it to the agreed price.
              </p>
            )}
            {paymentFields}
            <Notice error>{error}</Notice>
            <button className="primary" disabled={busy || Boolean(preview.error)}>
              {busy ? "Saving…" : "Confirm booking"}
            </button>
          </form>
        </Modal>
      )}

      {dialog?.kind === "payment" && (
        <Modal title={`Payment · ${dialog.enquiry.reference}`} onClose={() => setDialog(null)}>
          <form
            className="stack-form"
            onSubmit={(event) => {
              event.preventDefault();
              savePayment(dialog.enquiry);
            }}
          >
            <p>
              Record what {dialog.enquiry.name} has paid. Payment itself is still
              taken outside the website.
            </p>
            {paymentFields}
            <Notice error>{error}</Notice>
            <button className="primary" disabled={busy || Boolean(preview.error)}>
              {busy ? "Saving…" : "Save payment"}
            </button>
          </form>
        </Modal>
      )}

      {dialog?.kind === "date" && (
        <Modal title={`Change date · ${dialog.enquiry.reference}`} onClose={() => setDialog(null)}>
          <form
            className="stack-form"
            onSubmit={(event) => {
              event.preventDefault();
              saveNewDate(dialog.enquiry);
            }}
          >
            <p>
              {dialog.enquiry.name} · current date <strong>{formatDate(dialog.enquiry.shoot_date)}</strong>
            </p>
            <DatePicker
              inline
              allowBooked
              value={newDate}
              current={dialog.enquiry.shoot_date}
              booked={bookedDays}
              onChange={setNewDate}
              label="Choose the new shoot date"
            />
            {newDate && dateClash.length === 0 && (
              <p>
                <strong>
                  {formatDate(dialog.enquiry.shoot_date)} → {formatDate(newDate)}
                </strong>{" "}
                <span className="price-diff down">✓ free</span>
              </p>
            )}
            {dateClash.length > 0 && (
              <Notice error>
                {formatDate(newDate)} is already booked: {dateClash.map((c) => `${c.reference} (${c.name})`).join(", ")}.
                Choose another day, or save only if the studio can cover both.
              </Notice>
            )}
            <p className="muted">
              Only the date changes. Payments, package and status stay as they are. The old date becomes free for
              other couples.
            </p>
            <Notice error>{error}</Notice>
            <button className="primary" disabled={busy || !newDate}>
              {busy ? "Saving…" : dateClash.length ? "Save anyway" : "Save new date"}
            </button>
          </form>
        </Modal>
      )}

      {dialog?.kind === "dateSaved" && (
        <Modal title="Date changed" onClose={() => setDialog(null)}>
          <div className="stack-form">
            <p>
              <strong>
                ✓ {dialog.enquiry.reference} moved from {formatDate(dialog.from)} to {formatDate(dialog.enquiry.shoot_date)}.
              </strong>
            </p>
            <p>Send {dialog.enquiry.name} a new confirmation with the new date?</p>
            <div className="row-actions">
              <button type="button" className="button-outline small" onClick={() => setDialog(null)}>
                Not now
              </button>
              <a
                className="small"
                href={customerWhatsappLink(dialog.enquiry.phone, confirmationMessage(dialog.enquiry, formatDate))}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  noteSent(dialog.enquiry, "confirmation");
                  setDialog(null);
                }}
              >
                Send new confirmation
              </a>
            </div>
          </div>
        </Modal>
      )}

      {dialog?.kind === "undo" && (
        <Modal title={`Undo booking ${dialog.enquiry.reference}?`} onClose={() => setDialog(null)}>
          <div className="stack-form">
            <p>
              This booking has <strong>{formatRM(paymentSummary(dialog.enquiry).received)} received</strong>. Undoing
              frees the shoot date and moves it back to New enquiries.
            </p>
            <p className="muted">
              The payment record stays, so you can refund the deposit or carry it forward if the couple books again.
            </p>
            <Notice error>{error}</Notice>
            <div className="row-actions">
              <button type="button" className="button-outline small" onClick={() => setDialog(null)}>
                Keep booking
              </button>
              <button type="button" className="small danger" disabled={busy} onClick={() => change(dialog.enquiry, "new")}>
                Undo booking
              </button>
            </div>
          </div>
        </Modal>
      )}

      {dialog?.kind === "deliver" && (
        <Modal title={`Mark as delivered · ${dialog.enquiry.reference}`} onClose={() => setDialog(null)}>
          <form
            className="stack-form"
            onSubmit={(event) => {
              event.preventDefault();
              change(dialog.enquiry, "completed", { driveLink });
            }}
          >
            {dialog.enquiry.payment_status !== "paid" && (
              <div className="notice error" role="alert">
                {formatRM(paymentSummary(dialog.enquiry).balance)} is still to collect. A booking can only be
                marked as delivered once it is paid in full.{" "}
                <button type="button" className="text-button" onClick={() => open("payment", dialog.enquiry)}>
                  Update payment
                </button>
              </div>
            )}
            <p>
              Paste the Google Drive link you sent to {dialog.enquiry.name}. It is
              saved here so you can resend it if they lose it.
            </p>
            <label>
              Google Drive link *
              <input
                type="url"
                value={driveLink}
                onChange={(e) => setDriveLink(e.target.value)}
                placeholder="https://drive.google.com/…"
                required
              />
            </label>
            <Notice error>{error}</Notice>
            <button className="primary" disabled={busy || dialog.enquiry.payment_status !== "paid"}>
              {busy ? "Saving…" : "Mark as delivered"}
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}
