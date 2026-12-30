import { useEffect, useState } from "react";
import { t } from "../lib/i18n";
import { Header } from "./Layout";
import { Footer, Icon, Notice, PhotoSlot } from "./UI";
import { HERITAGE_CATEGORIES, groupHeritage, listHeritage } from "../lib/heritage";

// Studio photograph still pending. Set to an image URL to replace the banner.
const HERITAGE_HERO_IMAGE = null;

// US07: public guide to traditional Malay wedding customs and attire. Only
// sections an admin has checked and published are shown.
export function HeritagePage({ client, auth }) {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(Boolean(client));
  const [error, setError] = useState("");
  const [tab, setTab] = useState("All");

  useEffect(() => {
    if (!client) return;
    let alive = true;
    listHeritage(client)
      .then((rows) => alive && setSections(rows))
      .catch((e) => alive && setError(e.message || "The heritage guide could not be loaded."))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [client]);

  const allGroups = groupHeritage(sections);
  // The four main topics always show as tabs; any other topic is added after them.
  const tabs = [
    ...HERITAGE_CATEGORIES,
    ...allGroups.map((g) => g.category).filter((c) => !HERITAGE_CATEGORIES.includes(c)),
  ];
  const groups = allGroups.filter((g) => tab === "All" || g.category === tab);
  return (
    <>
      <Header auth={auth} overlay />
      <main id="main-content" className="tf-heritage">
        <section className="tf-hero tf-page-hero">
          <div className="tf-hero-slide active">
            <PhotoSlot image={HERITAGE_HERO_IMAGE} label={t("[Traditional Malay wedding photograph]")} tone={2} />
          </div>
          <div className="tf-hero-copy">
            <h1>{t("Malay Wedding Heritage")}</h1>
            <p className="tf-hero-line">{t("Traditions held close, stories carried forward")}</p>
          </div>
        </section>
        <section className="tf-portfolio-intro page-width">
          <p>{t("A Malay wedding is a series of meaningful steps, from the first visit between families to the day the couple sit side by side as king and queen for a day. Here is what each tradition means.")}</p>
          <p className="tf-note">{t("Customs differ between states and families.")}</p>
        </section>

        <nav className="tf-chips page-width tf-heritage-tabs" aria-label={t("Heritage topics")}>
          {["All", ...tabs].map((name) => (
            <button
              key={name}
              type="button"
              className={`tf-chip${tab === name ? " is-active" : ""}`}
              aria-pressed={tab === name}
              onClick={() => setTab(name)}
            >
              {name === "All" ? t("All") : name}
            </button>
          ))}
        </nav>
        {loading ? (
          <p role="status" className="loading page-width">{t("Gathering the traditions…")}</p>
        ) : error ? (
          <div className="page-width">
            <Notice error>{t(error)}</Notice>
          </div>
        ) : !groups.length ? (
          // AC6: say so when nothing is published, or when the chosen topic is empty.
          <div className="page-width">
            <div className="empty-state" role="status">
              <Icon name="photo" size={30} />
              <h3>
                {sections.length ? t("Nothing in this topic yet.") : t("These stories are still being written.")}
              </h3>
              <p>
                {sections.length
                  ? t("Choose another topic to keep reading.")
                  : t("The studio is preparing the heritage guide and checking each tradition. Come back soon.")}
              </p>
            </div>
          </div>
        ) : (
          <div className="tf-heritage-body">
            {groups.map((g, gi) => (
              <section key={g.category} className="page-width tf-pk-section">
                <div className="tf-pk-head">
                  <span className="tf-eyebrow">{String(tabs.indexOf(g.category) + 1).padStart(2, "0")}</span>
                  <h2>{g.category}</h2>
                </div>
                <div className="tf-heritage-grid">
                  {g.sections.map((s, i) => (
                    <article key={s.id} className="tf-heritage-card">
                      <PhotoSlot image={s.image_url} alt={s.title} label={`[${s.title} photograph]`} tone={gi + i} />
                      <div className="tf-heritage-copy">
                        <h3>{s.title}</h3>
                        <p className="tf-heritage-summary">{s.summary}</p>
                        {s.body && <p>{s.body}</p>}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
        <section className="tf-band tf-light">
          <div className="tf-narrow">
            <p>{t("Planning a traditional wedding? We would love to capture every step of it.")}</p>
            <a className="tf-pill" href="#/contact">{t("Book your date")}</a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
