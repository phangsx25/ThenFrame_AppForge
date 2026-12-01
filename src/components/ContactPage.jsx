import { useEffect, useState } from "react";
import { Footer, Icon, Notice, PhotoSlot } from "./UI";
import { Header } from "./Layout";
import {
  EVENT_OPTIONS,
  HEARD_OPTIONS,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
  enquiryMessage,
  whatsappLink,
} from "../lib/site";
import { listCollections, listPhotos } from "../lib/gallery";
import { enquiryValues, submitEnquiry } from "../lib/enquiries";
import {
  removeSavedAlbums,
  toggleSavedAlbum,
  useSavedAlbums,
} from "../lib/savedAlbums";

// Client photograph still pending. Set to an image URL to replace the banner.
const CONTACT_BANNER_IMAGE = null;

const MAX_DATES = 3;
const today = () => new Date().toISOString().slice(0, 10);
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
  const [albums, setAlbums] = useState([]);
  useEffect(() => {
    let alive = true;
    if (!client || !saved.length) return;
    listCollections(client)
      .then(async (publicAlbums) => {
        const ids = new Set(publicAlbums.map((c) => c.id));
        const gone = saved.filter((a) => !ids.has(a.id)).map((a) => a.id);
        if (gone.length) removeSavedAlbums(gone);
        const keep = publicAlbums.filter((c) => saved.some((a) => a.id === c.id));
        const withCovers = await Promise.all(
          keep.map(async (c) => {
            const photos = await listPhotos(client, c.id).catch(() => []);
            return { ...c, cover: photos.find((p) => p.url)?.url || null };
          }),
        );
        if (alive) setAlbums(withCovers);
      })
      .catch(() => {
        if (alive) setAlbums([]);
      });
    return () => {
      alive = false;
    };
  }, [client, saved]);
  // Only show albums that are still saved (unsaving hides them at once).
  const visible = albums.filter((album) => saved.some((a) => a.id === album.id));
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

// Booking enquiry (US05): the enquiry is saved first so the studio has a
// record, then the visitor sends it to the studio on WhatsApp.
export function ContactPage({ client, auth, preselectId = null }) {
  const [form, setForm] = useState(EMPTY);
  const [chosen, setChosen] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(null); // { reference, url }
  const [dates, setDates] = useState([""]);
  const saved = useSavedAlbums();

  // Coming from "I like this style": save and tick that album.
  useEffect(() => {
    if (!preselectId || !client) return;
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

  const change = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  // One button: check the form, save the enquiry, then open WhatsApp.
  // The WhatsApp tab is opened straight away (inside the click) so browsers
  // do not block it while the enquiry is being saved.
  async function submit(event) {
    event.preventDefault();
    setError("");
    const details = {
      ...form,
      date: dates.filter(Boolean).map(readableDate).join(", "),
    };
    try {
      enquiryValues(details);
    } catch (e) {
      setError(e.message);
      return;
    }
    const albums = saved.filter((a) => chosen.includes(a.id));
    const tab = window.open("", "_blank");
    const go = (url) => {
      if (tab && !tab.closed) tab.location.href = url;
      else window.location.href = url;
    };
    setBusy(true);
    try {
      const reference = client ? await submitEnquiry(client, details, chosen) : "";
      const url = whatsappLink(enquiryMessage(details, reference, albums));
      setSent({ reference, url });
      go(url);
    } catch (e) {
      tab?.close();
      setError(
        `${e.message || "Your enquiry could not be saved."} You can still send it on WhatsApp below.`,
      );
      setSent({ reference: "", url: whatsappLink(enquiryMessage(details, "", albums)) });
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
            a few details below and your enquiry will open in WhatsApp, ready
            to send to the studio. We usually reply within a day.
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
              <p>
                WhatsApp has opened with your enquiry. Just press send. If it
                did not open, tap below.
              </p>
              <a className="tf-pill" href={sent.url} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" size={18} />
                Open WhatsApp
              </a>
            </div>
          ) : (
            <form className="tf-contact-form" onSubmit={submit} noValidate>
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
              <fieldset className="tf-field event-dates">
                <legend>Date of event(s) *</legend>
                {dates.map((value, i) => (
                  <div key={i} className="event-date-row">
                    <input
                      type="date"
                      min={today()}
                      value={value}
                      aria-label={`Event date ${i + 1}`}
                      required={i === 0}
                      onChange={(e) =>
                        setDates(dates.map((d, j) => (j === i ? e.target.value : d)))
                      }
                    />
                    {i > 0 && (
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => setDates(dates.filter((_, j) => j !== i))}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                {dates.length < MAX_DATES && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setDates([...dates, ""])}
                  >
                    + Add another date
                  </button>
                )}
              </fieldset>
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
                <button className="tf-pill" type="submit" disabled={busy}>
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
