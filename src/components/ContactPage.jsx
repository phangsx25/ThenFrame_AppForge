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
import { MAX_REFERENCE_ALBUMS, enquiryValues, submitEnquiry } from "../lib/enquiries";
import {
  removeSavedAlbums,
  toggleSavedAlbum,
  useSavedAlbums,
} from "../lib/savedAlbums";

// Client photograph still pending. Set to an image URL to replace the banner.
const CONTACT_BANNER_IMAGE = null;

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

// Saved albums (♡) shown as small previews; the visitor ticks up to three as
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
  const full = chosen.length >= MAX_REFERENCE_ALBUMS;
  return (
    <fieldset className="tf-field reference-albums">
      <legend>
        Albums you like (optional, up to {MAX_REFERENCE_ALBUMS})
      </legend>
      {!visible.length ? (
        <p className="reference-hint">
          Tap <Icon name="heart" size={14} /> Save on albums in the{" "}
          <a href="#/portfolio">portfolio</a> to add them here as style
          references.
        </p>
      ) : (
        <ul>
          {visible.map((album) => {
            const ticked = chosen.includes(album.id);
            return (
              <li key={album.id}>
                <label className={ticked ? "ticked" : ""}>
                  <input
                    type="checkbox"
                    checked={ticked}
                    disabled={!ticked && full}
                    onChange={() =>
                      setChosen(
                        ticked
                          ? chosen.filter((id) => id !== album.id)
                          : [...chosen, album.id],
                      )
                    }
                  />
                  {album.cover ? (
                    <img src={album.cover} alt="" loading="lazy" />
                  ) : (
                    <span className="reference-cover-empty">
                      <Icon name="photo" size={18} />
                    </span>
                  )}
                  <span>
                    <strong>{album.title}</strong>
                    <small>{album.style}</small>
                  </span>
                </label>
                <a href={`#/portfolio/${album.id}`}>View</a>
              </li>
            );
          })}
        </ul>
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
          current.includes(album.id) ? current : [album.id, ...current].slice(0, MAX_REFERENCE_ALBUMS),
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

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      enquiryValues(form);
    } catch (e) {
      setError(e.message);
      return;
    }
    const albums = saved.filter((a) => chosen.includes(a.id));
    setBusy(true);
    try {
      const reference = client ? await submitEnquiry(client, form, chosen) : "";
      setSent({ reference, url: whatsappLink(enquiryMessage(form, reference, albums)) });
    } catch (e) {
      setError(
        `${e.message || "Your enquiry could not be saved."} You can still send it on WhatsApp below.`,
      );
      setSent({ reference: "", url: whatsappLink(enquiryMessage(form, "", albums)) });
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
            a few details below. We save your enquiry and you send it to the
            studio on WhatsApp. We usually reply within a day.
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
              <p>Tap below to send it to the studio on WhatsApp.</p>
              <a className="tf-pill" href={sent.url} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" size={18} />
                Send on WhatsApp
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
              <TextField
                label="Date of event(s)"
                name="date"
                form={form}
                onChange={change}
                placeholder="You can list more than one date"
              />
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
                  Send on WhatsApp
                </a>
              )}
              <div className="tf-form-actions">
                <button className="tf-pill" type="submit" disabled={busy}>
                  {busy ? "Saving your enquiry…" : "Send enquiry"}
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
