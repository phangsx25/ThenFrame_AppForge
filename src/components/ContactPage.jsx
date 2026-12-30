import { useEffect, useState } from "react";
import { Footer, Icon, Notice, PhotoSlot } from "./UI";
import { Header } from "./Layout";
import { DatePicker } from "./DatePicker";
import { localToday } from "../lib/calendar";
import {
  EVENT_OPTIONS,
  HEARD_OPTIONS,
  SERVICE_OPTIONS,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
  enquiryMessage,
  whatsappLink,
} from "../lib/site";
import { listCollections } from "../lib/gallery";
import { useSavedAlbumDetails } from "../lib/useSavedAlbumDetails";
import {
  DATE_TAKEN_MESSAGE,
  enquiryValues,
  listBookedDates,
  submitEnquiry,
} from "../lib/enquiries";
import { ADD_ONS, formatPrice, packageChoice, packageGroups, serviceFor } from "../lib/packages";
import { readSavedAlbums, toggleSavedAlbum, useSavedAlbums } from "../lib/savedAlbums";
import { clearDraft, loadDraft, saveDraft } from "../lib/enquiryDraft";

// Client photograph still pending. Set to an image URL to replace the banner.
const CONTACT_BANNER_IMAGE = null;

// "2027-03-12" -> "12 Mar 2027" for the WhatsApp message and the studio.
function readableDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const EMPTY = {
  name: "",
  phone: "",
  email: "",
  serviceType: "",
  photoPackage: "",
  videoPackage: "",
  eventType: "",
  date: "",
  venue: "",
  heard: "",
  message: "",
};

function TextField({ label, name, form, onChange, type = "text", placeholder, required = true }) {
  return (
    <label className="tf-field">
      <span>
        {label}
        {required && " *"}
      </span>
      <input
        name={name}
        type={type}
        value={form[name]}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
      />
    </label>
  );
}

// Saved albums (♡) shown as small previews; the visitor ticks any of them as
// style references. Albums that are no longer public are dropped.
function ReferenceAlbums({ client, saved, chosen, setChosen }) {
  const { albums: visible } = useSavedAlbumDetails(client, saved);
  const allTicked = visible.length > 0 && visible.every((a) => chosen.includes(a.id));
  return (
    <fieldset className="tf-field ref-albums">
      <legend>Albums you like</legend>
      <p className="ref-albums-note">
        {visible.length
          ? `Optional · tick the albums you want the studio to see (${chosen.length} selected)`
          : "Optional · save albums you love in the portfolio and they will appear here."}
      </p>
      {visible.length === 0 ? (
        <a className="ref-albums-empty" href="#/portfolio">
          <Icon name="heart" size={18} />
          Browse the portfolio
        </a>
      ) : (
        <>
        <button
          type="button"
          className="ref-albums-toggle"
          onClick={() =>
            setChosen(
              allTicked
                ? chosen.filter((id) => !visible.some((a) => a.id === id))
                : [...new Set([...chosen, ...visible.map((a) => a.id)])],
            )
          }
        >
          {allTicked ? "Clear all" : "Select all"}
        </button>
        <div className="ref-albums-grid">
          {visible.map((album) => {
            const ticked = chosen.includes(album.id);
            return (
              <label
                key={album.id}
                className={`ref-album${ticked ? " ticked" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={ticked}
                  onChange={() =>
                    setChosen(
                      ticked
                        ? chosen.filter((id) => id !== album.id)
                        : [...chosen, album.id],
                    )
                  }
                />
                <span className="ref-album-cover">
                  {album.cover ? (
                    <img src={album.cover} alt="" loading="lazy" />
                  ) : (
                    <Icon name="photo" size={22} />
                  )}
                  <span className="ref-album-check" aria-hidden="true" />
                </span>
                <span className="ref-album-title">{album.title}</span>
                <span className="ref-album-type">{album.style}</span>
              </label>
            );
          })}
        </div>
        </>
      )}
    </fieldset>
  );
}

// Packages and add-ons (US05). Optional: the studio confirms the final price.
function PackagePicker({ form, setForm, addOns, setAddOns }) {
  const groups = packageGroups(form.serviceType);
  const choice = packageChoice(form, addOns);
  return (
    <fieldset className="tf-field pk-picker">
      <legend>Package and add-ons</legend>
      <p className="ref-albums-note">
        Optional · tick a package and any add-ons. The studio confirms the final price.
      </p>
      {groups.map((group) => (
        <div key={group.key} className="pk-group">
          {groups.length > 1 && <h3 className="pk-group-title">{group.label}</h3>}
          <div className="pk-cards">
            {group.list.map((pkg) => {
              const picked = form[group.key] === pkg.id;
              return (
                <label key={pkg.id} className={`pk-card${picked ? " ticked" : ""}`}>
                  <input
                    type="checkbox"
                    checked={picked}
                    onChange={() => {
                      const next = { ...form, [group.key]: picked ? "" : pkg.id };
                      setForm({ ...next, serviceType: serviceFor(next) });
                    }}
                  />
                  <span className="pk-card-check" aria-hidden="true" />
                  <span className="pk-card-name">{pkg.name}</span>
                  <span className="pk-card-price">{formatPrice(pkg.price)}</span>
                  <ul>
                    {pkg.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <span className="pk-card-deposit">Deposit {formatPrice(pkg.deposit)}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
      {groups.length > 0 && (
        <div className="pk-group">
          <h3 className="pk-group-title">Add-ons</h3>
          <div className="pk-addons">
            {ADD_ONS.map((a) => {
              const on = addOns.includes(a.id);
              return (
                <label key={a.id} className={`pk-addon${on ? " ticked" : ""}`}>
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => setAddOns(on ? addOns.filter((x) => x !== a.id) : [...addOns, a.id])}
                  />
                  <span>{a.name}</span>
                  <strong>+ {formatPrice(a.price)}</strong>
                </label>
              );
            })}
          </div>
        </div>
      )}
      {choice.total != null && (
        <p className="pk-total" role="status">
          Estimated total <strong>{formatPrice(choice.total)}</strong>
          {choice.deposit > 0 && <> · deposit {formatPrice(choice.deposit)} to lock in the date</>}
        </p>
      )}
    </fieldset>
  );
}

// Booking enquiry (US05): the enquiry is saved first so the studio has a
// record, then the visitor sends it to the studio on WhatsApp.
// US15: the form is kept on this device as a draft for 30 days, so a closed
// tab does not lose it; after sending, the visitor sees what happens next.
export function ContactPage({ client, auth, preselectId = null }) {
  const [form, setForm] = useState(EMPTY);
  // Coming from the Saved albums page ("#/contact/saved"): tick them all.
  const [chosen, setChosen] = useState(() =>
    preselectId === "saved" ? readSavedAlbums().map((a) => a.id) : [],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(null); // { reference, url }
  const saved = useSavedAlbums();
  const [addOns, setAddOns] = useState([]);
  const [bookedDates, setBookedDates] = useState([]);
  // A draft from an earlier visit, offered before the form is used.
  const [draftOffer, setDraftOffer] = useState(() => loadDraft());
  const dateTaken = Boolean(form.date) && bookedDates.includes(form.date);

  useEffect(() => {
    if (!client) return;
    let alive = true;
    listBookedDates(client).then((dates) => alive && setBookedDates(dates));
    return () => {
      alive = false;
    };
  }, [client]);

  // Coming from "I like this style": save and tick that album.
  useEffect(() => {
    if (!preselectId || preselectId === "saved" || !client) return;
    let alive = true;
    listCollections(client)
      .then((albums) => {
        const album = albums.find((c) => c.id === preselectId);
        if (!alive || !album) return;
        if (!saved.some((a) => a.id === album.id)) toggleSavedAlbum(album);
        setChosen((current) =>
          current.includes(album.id) ? current : [album.id, ...current],
        );
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
    // Only on arrival; later saves are handled by the visitor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, preselectId]);

  // Keep the form on this device while the visitor types (not while the
  // "Continue or start new?" question is still open, so it is not replaced).
  useEffect(() => {
    if (draftOffer || sent) return;
    saveDraft({ form, addOns, chosen });
  }, [form, addOns, chosen, draftOffer, sent]);

  function continueDraft() {
    setForm({ ...EMPTY, ...draftOffer.form });
    setAddOns(draftOffer.addOns || []);
    setChosen((current) => [...new Set([...(draftOffer.chosen || []), ...current])]);
    setDraftOffer(null);
  }

  function startNew() {
    clearDraft();
    setDraftOffer(null);
  }

  const change = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  // One button: check the form, save the enquiry, then open WhatsApp.
  // The WhatsApp tab is opened straight away (inside the click) so browsers
  // do not block it while the enquiry is being saved.
  async function submit(event) {
    event.preventDefault();
    setError("");
    // The studio's record keeps the date as 2027-03-12 so the admin page can
    // check it against other bookings; WhatsApp shows "12 Mar 2027".
    const details = { ...form, date: form.date ? readableDate(form.date) : "" };
    const record = { ...form };
    try {
      enquiryValues(details);
    } catch (e) {
      setError(e.message);
      return;
    }
    if (dateTaken) {
      setError(DATE_TAKEN_MESSAGE);
      return;
    }
    const albums = saved.filter((a) => chosen.includes(a.id));
    const choice = packageChoice(form, addOns);
    const tab = window.open("", "_blank");
    const go = (url) => {
      if (tab && !tab.closed) tab.location.href = url;
      else window.location.href = url;
    };
    setBusy(true);
    try {
      const reference = client ? await submitEnquiry(client, record, chosen, addOns) : "";
      const url = whatsappLink(enquiryMessage(details, reference, albums, choice));
      if (reference) clearDraft();
      setSent({ reference, url });
      go(url);
    } catch (e) {
      tab?.close();
      // Someone booked this date a moment ago: no WhatsApp fallback.
      if (/already booked/i.test(e.message || "")) {
        setBookedDates((dates) => [...dates, form.date]);
        setError(DATE_TAKEN_MESSAGE);
        return;
      }
      setError(
        `${e.message || "Your enquiry could not be saved."} You can still send it on WhatsApp below.`,
      );
      setSent({ reference: "", url: whatsappLink(enquiryMessage(details, "", albums, choice)) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header auth={auth} overlay />
      <main id="main-content" className="tf-contact">
        <section className="tf-contact-banner">
          <PhotoSlot
            image={CONTACT_BANNER_IMAGE}
            label="[Contact banner photograph]"
            tone={2}
          />
          <h1>Let’s start your journey</h1>
        </section>
        <section className="tf-contact-intro page-width">
          <p>
            <em>“We’re ready to book. What’s next?”</em> Wonderful! We are
            delighted you are thinking of ThenFrame for your celebration. Share
            a few details below and the studio will contact you on WhatsApp,
            usually within a day. Your enquiry also opens in WhatsApp, so you
            can send it yourself and keep a copy.
          </p>
        </section>
        <section className="tf-contact-form-wrap">
          {sent && !error ? (
            <div className="tf-contact-form enquiry-sent" role="status">
              <h2>Thank you, {form.name.trim().split(" ")[0] || "friend"}!</h2>
              {sent.reference && (
                <p>
                  Your enquiry <strong>{sent.reference}</strong> has been
                  received.
                </p>
              )}
              {sent.reference && (
                <p>
                  The studio will contact you on WhatsApp at{" "}
                  <strong>{form.phone.trim()}</strong>, usually within a day.
                </p>
              )}
              <p>
                WhatsApp has also opened with your enquiry. Press send if you
                would like a copy in your chat. If it did not open, tap below.
              </p>
              <a className="tf-pill" href={sent.url} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" size={18} />
                Open WhatsApp
              </a>
              {sent.reference && (
                <div className="enquiry-next">
                  <h3>What happens next</h3>
                  <ol>
                    <li>The studio contacts you on WhatsApp, usually within a day.</li>
                    <li>You agree the date, package and final price together.</li>
                    <li>A deposit secures your date; the balance is due 7 days before the event.</li>
                  </ol>
                  <p className="muted">Keep your reference {sent.reference} for any question.</p>
                </div>
              )}
            </div>
          ) : (
            <form className="tf-contact-form" onSubmit={submit} noValidate>
              {draftOffer && (
                <div className="enquiry-draft" role="status">
                  <p>
                    You have an unfinished enquiry from{" "}
                    <strong>{new Date(draftOffer.savedAt).toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" })}</strong>, saved on this device.
                  </p>
                  <div className="enquiry-draft-actions">
                    <button type="button" className="tf-pill" onClick={continueDraft}>
                      Continue
                    </button>
                    <button type="button" className="tf-pill tf-pill-outline" onClick={startNew}>
                      Start new
                    </button>
                  </div>
                </div>
              )}
              <TextField
                label="Your name"
                name="name"
                form={form}
                onChange={change}
                placeholder="Your first and last name"
              />
              <TextField
                label="Phone number"
                name="phone"
                type="tel"
                form={form}
                onChange={change}
                placeholder="e.g. 012-345 6789"
              />
              <TextField
                label="Email address"
                name="email"
                type="email"
                form={form}
                onChange={change}
                placeholder="you@example.com"
              />
              <fieldset className="tf-field tf-radios">
                <legend>Which service do you need? *</legend>
                {SERVICE_OPTIONS.map((option) => (
                  <label key={option}>
                    <input
                      type="radio"
                      name="serviceType"
                      value={option}
                      checked={form.serviceType === option}
                      onChange={change}
                      required
                    />
                    {option}
                  </label>
                ))}
              </fieldset>
              <PackagePicker form={form} setForm={setForm} addOns={addOns} setAddOns={setAddOns} />
              <fieldset className="tf-field tf-radios">
                <legend>What type of event are you hosting? *</legend>
                {EVENT_OPTIONS.map((option) => (
                  <label key={option}>
                    <input
                      type="radio"
                      name="eventType"
                      value={option}
                      checked={form.eventType === option}
                      onChange={change}
                      required
                    />
                    {option}
                  </label>
                ))}
              </fieldset>
              <div className="tf-field">
                <label htmlFor="event-date">Date of event *</label>
                <DatePicker
                  id="event-date"
                  value={form.date}
                  onChange={(date) => setForm({ ...form, date })}
                  min={localToday()}
                  booked={bookedDates}
                  invalid={dateTaken}
                  describedBy={dateTaken ? "date-taken date-hint" : "date-hint"}
                />
                {dateTaken && (
                  <small id="date-taken" className="tf-field-error" role="alert">
                    {DATE_TAKEN_MESSAGE}
                  </small>
                )}
                <small id="date-hint" className="tf-field-hint">
                  Celebrating over more than one day? Choose the first day and
                  list the other dates in your message. Greyed-out dates are
                  already booked.
                </small>
              </div>
              <TextField
                label="Venue of the event(s)"
                name="venue"
                form={form}
                onChange={change}
                placeholder="Can be anywhere!"
              />
              <label className="tf-field">
                <span>How did you hear about us? *</span>
                <select name="heard" value={form.heard} onChange={change} required>
                  <option value="" disabled>
                    Select option
                  </option>
                  {HEARD_OPTIONS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
              <ReferenceAlbums
                client={client}
                saved={saved}
                chosen={chosen}
                setChosen={setChosen}
              />
              <label className="tf-field">
                <span>Message</span>
                <textarea
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={change}
                  placeholder="Drop us a message here"
                />
              </label>
              <Notice error>{error}</Notice>
              {error && sent && (
                <a className="tf-pill tf-pill-outline" href={sent.url} target="_blank" rel="noreferrer">
                  <Icon name="whatsapp" size={18} />
                  Open WhatsApp
                </a>
              )}
              <div className="tf-form-actions">
                <button className="tf-pill" type="submit" disabled={busy || dateTaken}>
                  <Icon name="whatsapp" size={18} />
                  {busy ? "Saving your enquiry…" : "Send on WhatsApp"}
                </button>
              </div>
            </form>
          )}
        </section>
        <section className="tf-contact-direct page-width">
          <p>
            Prefer to chat straight away? Message the studio directly on
            WhatsApp at {WHATSAPP_DISPLAY}.
          </p>
          <a
            className="tf-pill tf-pill-outline"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="whatsapp" size={18} />
            WhatsApp us directly
          </a>
        </section>
      </main>
      <Footer />
    </>
  );
}
