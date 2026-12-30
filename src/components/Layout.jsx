import { useEffect, useRef, useState } from "react";
import { t } from "../lib/i18n";
import { Icon, Wordmark } from "./UI";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, SITE_LINKS } from "../lib/site";
import { accountName } from "../lib/account";
import { useSavedAlbums } from "../lib/savedAlbums";
import { setLang, useLang } from "../lib/i18n";
// Public header: wordmark plus a "Menu" button that opens a full-screen menu.
// `overlay` places it transparently over a full-bleed hero image.
export function Header({ auth, overlay = false }) {
  useLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef(null);
  const savedCount = useSavedAlbums().length;
  // The header stays fixed at the top; once the page scrolls it gains a solid
  // background so the ThenFrame wordmark is always readable.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <header
      className={`site-header${overlay ? " overlay" : ""}${scrolled ? " scrolled" : ""}${open ? " menu-open" : ""}`}
    >
      <div className="site-header-bar">
        <Wordmark />
        <div className="site-header-actions">
          <LanguageSwitch />
          <a
            className="account-link saved-link"
            href="#/saved"
            aria-label={t("Saved albums ({count})", { count: savedCount })}
            title={t("Saved albums")}
          >
            <Icon name={savedCount ? "heart-filled" : "heart"} size={18} />
            {savedCount > 0 && <span className="saved-count">{savedCount}</span>}
          </a>
          {auth.isAdmin ? (
            <a className="account-link" href="#/admin">
              <Icon name="user" size={16} />{t("Studio")}</a>
          ) : (
            <a
              className="account-link studio-icon-link"
              href="#/admin/login"
              aria-label={t("Studio login")}
              title={t("Studio login")}
            >
              <Icon name="user" size={18} />
            </a>
          )}
          <button
            ref={toggleRef}
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(!open)}
          >
            <span>{open ? t("Close") : t("Menu")}</span>
            <Icon name={open ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>
      <nav
        id="site-menu"
        aria-label={t("Main navigation")}
        className="site-menu"
        onClick={(event) => {
          if (event.target.closest("a")) setOpen(false);
        }}
      >
        <ul>
          {SITE_LINKS.map(([label, href]) => (
            <li key={href}>
              <a href={href}>{t(label)}</a>
            </li>
          ))}
        </ul>
        <div className="site-menu-extra">
          <a className="tf-pill" href="#/contact">{t("Book your date")}</a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
            <Icon name="instagram" size={18} />
            {INSTAGRAM_HANDLE}
          </a>
        </div>
      </nav>
    </header>
  );
}
export function Workspace({
  auth,
  admin = false,
  children,
  active = "Overview",
  onSection,
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const name = accountName(auth.session?.user, auth.profile);
  async function logout() {
    setBusy(true);
    try {
      await auth.logout();
      window.location.hash = "/admin/login";
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={`workspace${admin ? " admin-workspace" : ""}`}>
      <aside className="sidebar">
        <Wordmark light />
        <p className="eyebrow">{t("STUDIO MANAGEMENT")}</p>
        <nav aria-label={t("Studio navigation")}>
          {[
            ["Overview", null],
            ["Booking", "#/booking"],
            ["Portfolio", null],
            ["Heritage", "#/admin/heritage"],
            ["Reviews", "#/admin/reviews"],
            ["Reports", "#/admin/reports"],
          ].map(([label, href]) =>
            href ? (
              <a key={label} className={active === label ? "active" : ""} href={href}>
                {label}
              </a>
            ) : (
              <button
                key={label}
                className={active === label ? "active" : ""}
                onClick={() => onSection(label)}
              >
                {label}
              </button>
            ),
          )}
        </nav>
        <div className="sidebar-bottom">
          <p className="sidebar-note">{t("Your studio, in focus.")}<span>{t("Defining Timeless Moments")}</span>
          </p>
          <a href="#/">
            <Icon name="arrow" size={17} />{t("Back to website")}</a>
          <button disabled={busy} onClick={logout}>
            <Icon name="logout" size={18} />
            {busy ? t("Signing out…") : t("Logout")}
          </button>
          {error && <p role="alert">{error}</p>}
        </div>
      </aside>
      <div className="workspace-main">
        <header className="workspace-header">
          <div>
            <span className="eyebrow">{t("STUDIO")}</span>
            <span className="breadcrumb">/</span>
            {active}
          </div>
          <a
            href="#/account"
            aria-label={t("Account settings")}
            className="profile-chip"
          >
            <span className="avatar">{name.charAt(0).toUpperCase()}</span>
            <div>
              {name}
              <small>{t("Studio admin")}</small>
            </div>
          </a>
        </header>
        <main id="main-content">{children}</main>
        <footer className="workspace-footer">{t("ThenFrame · Defining Timeless Moments")}</footer>
      </div>
    </div>
  );
}

// US14: EN / BM switch. The choice is kept on this device (AC02); a first
// visit shows English (AC03).
export function LanguageSwitch() {
  const lang = useLang();
  return (
    <div className="lang-switch" role="group" aria-label="Language / Bahasa">
      {[
        ["en", "EN", "English"],
        ["ms", "BM", "Bahasa Melayu"],
      ].map(([code, short, name]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          aria-label={name}
          title={name}
          className={lang === code ? "active" : ""}
          onClick={() => setLang(code)}
        >
          {short}
        </button>
      ))}
    </div>
  );
}
