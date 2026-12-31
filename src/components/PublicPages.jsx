import { useEffect, useRef, useState } from "react";
import { listCollections, listPhotos } from "../lib/gallery";
import {
  Footer,
  Icon,
  LongArrow,
  Modal,
  Notice,
  PhotoSlot,
  Placeholder,
  SaveAlbumButton,
} from "./UI";
import { toggleSavedAlbum, useSavedAlbums } from "../lib/savedAlbums";
import { MOST_LOVED_MIN, listMostLoved, mostLovedCollections } from "../lib/collectionSaves";
import { Header } from "./Layout";
import { ReviewsSection } from "./ReviewsPage";
import { useHorizontalGallery, useScrollReveal } from "../lib/motion";
import {
  ADD_ONS,
  PHOTO_EXTRAS,
  PHOTO_PACKAGES,
  TERMS,
  VIDEO_EXTRAS,
  VIDEO_PACKAGES,
  formatPrice,
} from "../lib/packages";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_DISPLAY,
} from "../lib/site";

// A sideways-scrolling row with photos in varied sizes and heights. Swipe on
// phones; on desktop use the arrows, a trackpad, or the mouse wheel (which
// scrolls the row until it reaches either end, then scrolls the page).
// Pinned horizontal gallery from the studio's live site. Frames stay empty
// until the studio provides photographs.
const GALLERY_FRAMES = [
  { label: "Akad", w: 14, top: 52 },
  { label: "Preparation", w: 14, top: 22 },
  { label: "Sanding", w: 24, top: 20 },
  { label: "Outdoor", w: 16, top: 14 },
  { label: "Reception", w: 21, top: 34 },
  { label: "Portrait", w: 14, top: 16 },
  { label: "Details", w: 20, top: 30 },
].map((frame, i) => ({
  ...frame,
  image: `https://pub-547d1120ad2848b287906af4c24b1063.r2.dev/${
    [
      "afifah-haziq",
      "anis-aqil",
      "azeera-syukri",
      "farah-aqil",
      "saziana-najmi",
      "thaqif-uzma",
      "yana-hariz",
    ][i]
  }/cover-2400.webp`,
}));

function RevealLines({ as: Tag = "h2", lines, className = "" }) {
  return (
    <Tag className={className} data-reveal-lines>
      {lines.map((line) => (
        <span key={line} className="reveal-line">
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  );
}

function HorizontalGallery({ items, intro, outro }) {
  const section = useRef(null);
  const track = useRef(null);
  useHorizontalGallery(section, track);
  return (
    <section className="hg" ref={section} aria-label="Selected stories gallery">
      <div className="hg-track" ref={track}>
        <div className="hg-panel hg-intro">{intro}</div>
        {items.map((item, i) => (
          <figure key={i} className="hg-card" style={{ "--w": item.w, "--top": item.top }}>
            <PhotoSlot image={item.image} label={`[Photo ${pad(i + 1)}]`} tone={i} />
            <figcaption className="hg-caption">
              <span>{item.label}</span>
              <span>{pad(i + 1)}</span>
            </figcaption>
          </figure>
        ))}
        <div className="hg-panel hg-outro">{outro}</div>
      </div>
    </section>
  );
}

const HERO_SLIDES = [
  { line: "Wedding Photography", image: "https://thenframecreative.com/media/home-page-1-2400.webp" },
  { line: "Defining timeless moments", image: "https://thenframecreative.com/media/home-page-2-2400.webp" },
  { line: "Honest moments, beautiful memories", image: "https://thenframecreative.com/media/home-page-3-2400.webp" },
  { line: "Your story, beautifully kept", image: "https://thenframecreative.com/media/home-page-4-2400.webp" },
];
const PACKAGES = [
  {
    title: "The wedding day",
    text: "For the meaningful moments, the celebrations and everything in between.",
    image: "https://thenframecreative.com/media/package-1-1200.webp",
  },
  {
    title: "An intimate celebration",
    text: "A thoughtful approach to the smaller stories that deserve to be remembered.",
    image: "https://thenframecreative.com/media/package-4-1200.webp",
  },
  {
    title: "A moment for two",
    text: "Natural portraits, honest connections and the beginning of your story.",
    image: "https://thenframecreative.com/media/package-5-1200.webp",
  },
];
const STORY_IMAGE = "https://thenframecreative.com/media/home-page-3-2400.webp";

const pad = (n) => String(n).padStart(2, "0");

function useCarousel(count, interval = 0) {
  const [index, setIndex] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    )?.matches;
    if (!interval || reduce) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(id);
  }, [count, interval, resetKey]);
  const step = (delta) => {
    setIndex((i) => (i + delta + count) % count);
    setResetKey((k) => k + 1);
  };
  return [index, step];
}

function SlideControls({ index, count, onStep, label }) {
  return (
    <div className="tf-controls">
      <button onClick={() => onStep(-1)} aria-label={`Previous ${label}`}>
        <LongArrow dir="left" />
      </button>
      <span className="tf-counter">
        <span>{pad(index + 1)}</span>
        <span aria-hidden="true">/</span>
        <span>{pad(count)}</span>
      </span>
      <button onClick={() => onStep(1)} aria-label={`Next ${label}`}>
        <LongArrow />
      </button>
    </div>
  );
}

function HeroSlider() {
  const [index, step] = useCarousel(HERO_SLIDES.length, 6000);
  return (
    <section
      className="tf-hero"
      aria-roledescription="carousel"
      aria-label="Featured photographs"
    >
      {HERO_SLIDES.map((slide, i) => (
        <div
          key={i}
          className={`tf-hero-slide${i === index ? " active" : ""}`}
          aria-hidden={i !== index}
        >
          <PhotoSlot
            image={slide.image}
            label={`[Hero photograph ${pad(i + 1)}]`}
            tone={i}
          />
        </div>
      ))}
      <div className="tf-hero-copy">
        <h1 className="tf-hero-title" data-reveal-lines>
          <span className="reveal-line">
            <span>Welcome to </span>
          </span>
          <span className="reveal-line">
            <span>ThenFrame</span>
          </span>
        </h1>
        <p key={index} className="tf-hero-line">
          {HERO_SLIDES[index].line}
        </p>
        <SlideControls
          index={index}
          count={HERO_SLIDES.length}
          onStep={step}
          label="slide"
        />
      </div>
    </section>
  );
}

function PackagesCarousel() {
  const [index, step] = useCarousel(PACKAGES.length);
  const current = PACKAGES[index];
  return (
    <section
      className="tf-band tf-dark tf-packages"
      id="packages"
      aria-roledescription="carousel"
      aria-label="Packages"
    >
      <div className="tf-narrow">
        <PhotoSlot
          key={index}
          className="tf-package-photo"
          image={current.image}
          label={`[Package photograph ${pad(index + 1)}]`}
          tone={index + 1}
        />
        <span className="tf-eyebrow">Packages</span>
        <h2>{current.title}</h2>
        <p className="tf-quote">“{current.text}”</p>
        <SlideControls
          index={index}
          count={PACKAGES.length}
          onStep={step}
          label="package"
        />
        <a className="tf-pill" href="#/contact">
          Ready to connect
        </a>
        <a className="tf-text-link" href="#/packages">
          See all packages
        </a>
      </div>
    </section>
  );
}

export function Home({ client, auth }) {
  const main = useRef(null);
  useScrollReveal(main);
  return (
    <>
      <Header auth={auth} overlay />
      <main id="main-content" ref={main}>
        <HeroSlider />
        <section className="tf-tagline">
          <RevealLines lines={["“Defining Timeless Moments”"]} />
          <p data-reveal>Wedding photography for the stories you’ll keep</p>
        </section>
        <HorizontalGallery
          items={GALLERY_FRAMES}
          intro={
            <>
              <span className="tf-eyebrow">Selected stories</span>
              <h2>Moments we have been trusted to keep</h2>
              <p>Keep scrolling to wander through the frames.</p>
            </>
          }
          outro={
            <>
              <h2>Every story deserves its own frame</h2>
              <a className="tf-pill" href="#/portfolio">
                View the portfolio
              </a>
            </>
          }
        />
        <section className="tf-story" id="our-story">
          <div className="tf-story-image">
            <PhotoSlot className="js-parallax" image={STORY_IMAGE} label="[Landscape photograph]" tone={1} />
          </div>
          <div className="tf-story-copy page-width">
            <RevealLines className="tf-story-title" lines={["Our story,", "where every story begins"]} />
            <div className="tf-story-text">
              <p data-reveal>
                Not just how your day looked, but how it felt: the tenderness,
                the traditions and everything in between.
              </p>
              <p data-reveal>
                ThenFrame captures the honest moments of your celebration and
                keeps them beautifully for the years to come.
              </p>
              <div className="tf-story-actions" data-reveal>
                <a className="tf-pill" href="#/contact">
                  Begin your story
                </a>
                <a className="tf-text-link" href="#/packages">
                  See our packages
                </a>
              </div>
            </div>
          </div>
        </section>
        <section className="tf-latest">
          <PortfolioSection client={client} preview />
        </section>
        <ReviewsSection client={client} auth={auth} home />
        <PackagesCarousel />
      </main>
      <Footer />
    </>
  );
}
export function PortfolioSection({
  client,
  preview = false,
  selectedId = null,
}) {
  const [collections, setCollections] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const [eventType, setEventType] = useState(""),
    [refresh, setRefresh] = useState(0);
  // US12: Latest / Most Loved tabs on the home page and the portfolio.
  const [ranking, setRanking] = useState([]),
    [tab, setTab] = useState("latest");
  useEffect(() => {
    if (selectedId || !client) return;
    let active = true;
    listMostLoved(client)
      .then((rows) => active && setRanking(rows))
      .catch(() => active && setRanking([]));
    return () => {
      active = false;
    };
  }, [client, selectedId, refresh]);
  useEffect(() => {
    let active = true;
    if (!client) {
      return;
    }
    listCollections(client)
      .then((data) => {
        if (active) setCollections(data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client, refresh]);
  const matches = (c) => !eventType || c.style === eventType;
  const filtered = collections.filter((c) => (!selectedId || c.id === selectedId) && matches(c));
  const fullPortfolio = !preview && !selectedId;
  const loved = selectedId ? [] : mostLovedCollections(ranking, collections);
  const showTabs = loved.length >= MOST_LOVED_MIN;
  const lovedTab = showTabs && tab === "loved";
  // On the portfolio, search and event type also apply to Most Loved.
  const shown = lovedTab && fullPortfolio ? loved.filter(matches) : filtered;
  const lovedTabs = (
    <div className="tf-chips tf-loved-tabs" role="group" aria-label="Show collections">
      {[
        ["latest", "Latest"],
        ["loved", "Most Loved"],
      ].map(([key, label]) => (
        <button
          key={key}
          type="button"
          className={`tf-chip${tab === key ? " is-active" : ""}`}
          aria-pressed={tab === key}
          onClick={() => setTab(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
  const reload = () => {
    setLoading(true);
    setError("");
    setRefresh((n) => n + 1);
  };
  return (
    <section
      className={`portfolio-section page-width${fullPortfolio ? " tf-portfolio" : ""}`}
      id="portfolio"
    >
      {!fullPortfolio && (
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {preview ? "FRESH FROM THE STUDIO" : "A FEW FRAMES / OUR PORTFOLIO"}
            </span>
            <h2>
              {preview ? (lovedTab ? "Most Loved" : "Latest Work") : "A story, in frames."}
            </h2>
            {showTabs && preview && lovedTabs}
          </div>
          {preview ? (
            <a className="text-link" href="#/portfolio">
              View All <Icon name="arrow" size={16} />
            </a>
          ) : (
            <button className="text-button" onClick={reload}>
              Refresh portfolio ↻
            </button>
          )}
        </div>
      )}
      {fullPortfolio && showTabs && lovedTabs}
      {fullPortfolio && (
        <div className="filters tf-filters">
          <label>
            Event type
            <select
              aria-label="Event type"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
            >
              <option value="">All event types</option>
              {[
                ...new Set(collections.map((c) => c.style).filter(Boolean)),
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <button className="text-button" onClick={reload}>
            Refresh portfolio ↻
          </button>
        </div>
      )}
      {!client ? (
        <Notice>
          The studio’s portfolio connection is not configured yet.
        </Notice>
      ) : loading ? (
        <p role="status" className="loading">
          Gathering the stories…
        </p>
      ) : error ? (
        <Notice error>
          {error}{" "}
          <button className="text-button" onClick={reload}>
            Try again
          </button>
        </Notice>
      ) : !shown.length ? (
        <div className="empty-state">
          <Icon name="photo" size={30} />
          <h3>
            {eventType
              ? "No stories of this event type yet."
              : "Every story begins with a frame."}
          </h3>
          <p>
            {eventType
              ? "Try another event type."
              : "The studio has not published any collections yet. Come back soon."}
          </p>
        </div>
      ) : fullPortfolio ? (
        <Masonry
          items={shown}
          render={(c, i) => (
            <PublicCollection
              key={c.id + refresh}
              collection={c}
              client={client}
              variant="masonry"
              tall={i % 5 === 2}
              saves={lovedTab ? c.saves : null}
            />
          )}
        />
      ) : (
        <div className={selectedId ? "" : "portfolio-grid"}>
          {(lovedTab ? loved : preview ? shown.slice(0, 3) : shown).map((c) => (
            <PublicCollection
              key={c.id + refresh}
              collection={c}
              client={client}
              detail={Boolean(selectedId)}
              saves={lovedTab ? c.saves : null}
            />
          ))}
        </div>
      )}
      {selectedId && (
        <a className="text-link" href="#/portfolio">
          ← All collections
        </a>
      )}
    </section>
  );
}
function useColumnCount() {
  const read = () =>
    window.innerWidth <= 640 ? 1 : window.innerWidth <= 1000 ? 2 : 3;
  const [count, setCount] = useState(read);
  useEffect(() => {
    const onResize = () => setCount(read());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return count;
}

// Row-order masonry: item 1 goes to column 1, item 2 to column 2, and so on,
// so the newest collections still read first.
function Masonry({ items, render }) {
  const count = useColumnCount();
  const columns = Array.from({ length: count }, () => []);
  items.forEach((item, i) => columns[i % count].push([item, i]));
  return (
    <div className="tf-masonry">
      {columns.map((column, c) => (
        <div className="tf-masonry-col" key={c}>
          {column.map(([item, i]) => render(item, i))}
        </div>
      ))}
    </div>
  );
}

function PublicCollection({
  collection,
  client,
  detail,
  variant = "card",
  tall = false,
  saves = null,
}) {
  const [photos, setPhotos] = useState([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [version, setVersion] = useState(0),
    [lightbox, setLightbox] = useState(null);
  const savedAlbums = useSavedAlbums();
  const isSaved = savedAlbums.some((a) => a.id === collection.id);
  const saveButton = (
    <SaveAlbumButton
      collection={collection}
      saved={isSaved}
      onToggle={toggleSavedAlbum}
    />
  );
  useEffect(() => {
    let alive = true;
    listPhotos(client, collection.id)
      .then((data) => {
        if (alive) setPhotos(data);
      })
      .catch((e) => {
        if (alive) setError(e.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [client, collection.id, version]);
  useEffect(() => {
    if (!lightbox) return;
    const close = (e) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [lightbox]);
  const cover = photos.find((p) => p.url);
  if (variant === "masonry")
    return (
      <article className="tf-story-card">
        <a className="tf-story-link" href={`#/portfolio/${collection.id}`}>
          <div className={`tf-story-cover${tall ? " tall" : ""}`}>
            {cover ? (
              <img
                src={cover.url}
                alt={cover.caption || collection.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <PhotoSlot
                label={loading ? "[Loading photographs…]" : "[Cover photograph]"}
                tone={tall ? 2 : 1}
              />
            )}
          </div>
          <h3>{collection.title}</h3>
          <span>
            {collection.style || "ThenFrame stories"}
            {saves != null && (
              <span className="tf-loved-count" aria-label={`Saved ${saves} ${saves === 1 ? "time" : "times"}`}>
                <Icon name="heart-filled" size={13} />
                {saves}
              </span>
            )}
          </span>
        </a>
        {saveButton}
        <Notice error>{error}</Notice>
      </article>
    );
  return (
    <article className={`portfolio-card ${detail ? "collection-detail" : ""}`}>
      {!detail && (
        <a className="cover-link" href={`#/portfolio/${collection.id}`}>
          {cover ? (
            <img
              src={cover.url}
              alt={cover.caption || collection.title}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <Placeholder
              label={
                loading
                  ? "[Loading photographs…]"
                  : "[A story waiting to be shared]"
              }
            />
          )}
        </a>
      )}
      <div className="collection-heading">
        <div>
          <span className="eyebrow">
            {collection.style || "THENFRAME STORIES"}
          </span>
          {saves != null && (
            <span className="tf-loved-count" aria-label={`Saved ${saves} ${saves === 1 ? "time" : "times"}`}>
              <Icon name="heart-filled" size={13} />
              {saves}
            </span>
          )}
          <h3>
            {detail ? (
              collection.title
            ) : (
              <a href={`#/portfolio/${collection.id}`}>{collection.title}</a>
            )}
          </h3>
          <p>{collection.description}</p>
        </div>
        <div className="collection-actions">
          {saveButton}
          {detail && (
            <a className="tf-pill" href={`#/contact/${collection.id}`}>
              I like this style · Book your date
            </a>
          )}
          {detail && (
            <button
              className="button-outline small"
              onClick={() => {
                setLoading(true);
                setError("");
                setVersion((n) => n + 1);
              }}
            >
              Refresh photo links
            </button>
          )}
        </div>
      </div>
      <Notice error>{error}</Notice>
      {detail ? (
        loading ? (
          <p role="status">Loading photographs…</p>
        ) : (
          <>
            {!photos.length && (
              <Notice>This collection has no published photographs yet.</Notice>
            )}
            <div className="photo-grid">
              {photos.map((photo) => (
                <figure key={photo.id}>
                  {photo.url ? (
                    <button
                      className="photo-open"
                      onClick={() => setLightbox(photo)}
                      aria-label={`View ${photo.caption || "photograph"}`}
                    >
                      <img
                        src={photo.url}
                        alt={photo.caption || collection.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.alt =
                            "Photo link expired. Refresh photo links.";
                        }}
                      />
                    </button>
                  ) : (
                    <div className="photo-unavailable">
                      Photo unavailable. Refresh photo links.
                    </div>
                  )}
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
          </>
        )
      ) : (
        <a className="text-link" href={`#/portfolio/${collection.id}`}>
          View collection <Icon name="arrow" size={16} />
        </a>
      )}
      {lightbox && (
        <Modal
          title={lightbox.caption || collection.title}
          className="photo-dialog"
          onClose={() => setLightbox(null)}
        >
          <img
            className="photo-viewer-image"
            src={lightbox.url}
            alt={lightbox.caption || collection.title}
          />
        </Modal>
      )}
    </article>
  );
}
// Client photographs are still pending for the portfolio and packages pages.
const PORTFOLIO_HERO_IMAGE = null;
const PACKAGES_PORTRAIT_IMAGE = null;
const PACKAGES_BANNER_IMAGE = null;

export function PortfolioPage({ client, auth, selectedId }) {
  return (
    <>
      <Header auth={auth} overlay={!selectedId} />
      <main id="main-content">
        {!selectedId && (
          <>
            <section className="tf-hero tf-page-hero">
              <div className="tf-hero-slide active">
                <PhotoSlot
                  image={PORTFOLIO_HERO_IMAGE}
                  label="[Portfolio cover photograph]"
                  tone={2}
                />
              </div>
              <div className="tf-hero-copy">
                <h1>Portfolio</h1>
                <p className="tf-hero-line">Every photo tells a story</p>
              </div>
            </section>
            <section className="tf-portfolio-intro page-width">
              <p>
                This is our portfolio of weddings and celebrations. Take a
                peek at some of the stories we have been trusted to keep.
              </p>
              <p className="tf-note">
                Tip: click an album to see all its photos.
              </p>
            </section>
          </>
        )}
        <PortfolioSection client={client} selectedId={selectedId} />
      </main>
      <Footer />
    </>
  );
}

// One package on the Packages page (layout follows the studio's live site).
function PackageCard({ pkg, kind = "Photography", extras = [] }) {
  return (
    <article className={`tf-pk-card${pkg.featured ? " featured" : ""}`}>
      <PhotoSlot className="tf-pk-card-photo" image={null} label="" tone={1} />
      <div className="tf-pk-card-body">
        <span className="tf-pk-kind">
          {kind}
          {pkg.featured && <em>Most complete</em>}
        </span>
        <h3>{pkg.name}</h3>
        <p className="tf-pk-price">{formatPrice(pkg.price)}</p>
        <ul>
          {[...pkg.features, `Deposit ${formatPrice(pkg.deposit)} (non-refundable)`, ...extras].map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <p className="tf-pk-note">** Excludes transport **</p>
        <a className="tf-pill" href="#/contact">
          Book this package
        </a>
      </div>
    </article>
  );
}

export function PackagesPage({ auth }) {
  return (
    <>
      <Header auth={auth} />
      <main id="main-content" className="tf-packages-page">
        <section className="page-width tf-pk-top">
          <h1 className="tf-pk-label">Packages</h1>
          <div className="tf-pk-intro">
            <h2>Your day, your way</h2>
            <PhotoSlot
              className="tf-pk-portrait"
              image={PACKAGES_PORTRAIT_IMAGE}
              label="[Portrait]"
              tone={3}
            />
            <div className="tf-pk-text">
              <p>
                ThenFrame is a wedding photography studio in Malaysia, capturing
                akad, reception and every celebration in between.
              </p>
              <p>
                Every package is shaped around your day: the traditions you
                hold close, the people who matter and the moments you will
                want to return to for years to come.
              </p>
            </div>
          </div>
        </section>
        <section className="page-width tf-pk-banner">
          <PhotoSlot
            image={PACKAGES_BANNER_IMAGE}
            label="[Wide wedding photograph]"
            tone={1}
          />
        </section>
        <div className="tf-pk-body">
          <nav className="tf-chips page-width" aria-label="Package sections">
            {[
              ["#/packages#photography", "Photography"],
              ["#/packages#add-ons", "Add-ons"],
              ["#/packages#videography", "Videography"],
              ["#/packages#terms", "Terms & conditions"],
              ["#/packages#contact-us", "Contact"],
            ].map(([href, label]) => (
              <a key={href} className="tf-chip" href={href}>
                {label}
              </a>
            ))}
          </nav>
          <section className="page-width tf-pk-section" id="photography">
            <div className="tf-pk-head">
              <span className="tf-eyebrow">Photography</span>
              <h2>Wedding photography</h2>
            </div>
            <div className="tf-pk-grid">
              {PHOTO_PACKAGES.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} extras={PHOTO_EXTRAS} />
              ))}
            </div>
          </section>
          <section className="page-width tf-pk-section" id="add-ons">
            <div className="tf-pk-head">
              <span className="tf-eyebrow">Make it yours</span>
              <h2>Add-ons</h2>
            </div>
            <ul className="tf-addons">
              {ADD_ONS.map((a) => (
                <li key={a.id}>
                  <span>{a.name}</span>
                  <strong>{formatPrice(a.price)}</strong>
                </li>
              ))}
            </ul>
          </section>
          <section className="page-width tf-pk-section" id="videography">
            <div className="tf-pk-head">
              <span className="tf-eyebrow">Videography</span>
              <h2>Wedding films</h2>
            </div>
            <div className="tf-pk-grid tf-pk-grid-video">
              <PhotoSlot className="tf-pk-video-photo" image={null} label="[Videography photograph]" tone={3} />
              {VIDEO_PACKAGES.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} kind="Videography" extras={VIDEO_EXTRAS} />
              ))}
            </div>
          </section>
          <section className="page-width tf-pk-section" id="terms">
            <div className="tf-pk-head">
              <span className="tf-eyebrow">Before you book</span>
              <h2>Terms &amp; conditions</h2>
            </div>
            <div className="tf-terms">
              {TERMS.map((t, i) => (
                <details key={t.title} open={i === 0}>
                  <summary>
                    <span>{pad(i + 1)}</span>
                    {t.title}
                  </summary>
                  <ul>
                    {t.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </section>
        </div>
        <section className="tf-pk-contact" id="contact-us">
          <div className="page-width tf-pk-contact-inner">
            <div>
              <blockquote>
                “When people look at my pictures, I want them to feel the way they
                do when they want to read a line of a poem twice.”
              </blockquote>
              <h2>Contact us</h2>
              <ul>
                <li>
                  <Icon name="whatsapp" size={18} />
                  WhatsApp: {WHATSAPP_DISPLAY}
                </li>
                <li>
                  <Icon name="instagram" size={18} />
                  Instagram:{" "}
                  <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
                    {INSTAGRAM_HANDLE}
                  </a>
                </li>
              </ul>
              <a className="tf-pill tf-pill-light" href="#/contact">
                Book your date
              </a>
            </div>
            <PhotoSlot className="tf-pk-contact-photo" image={null} label="[Contact photograph]" tone={2} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
