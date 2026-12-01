import { useEffect, useState } from "react";
import { WHATSAPP_URL } from "../lib/site";

// Placeholder for the ThenFrame Assistant (US11, planned for Sprint 3): the
// chat button sits bottom right and stays put while scrolling, but only says
// "coming soon" and points to WhatsApp.
export default function ChatComingSoon() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <div className="tf-chat">
      {open && (
        <section className="tf-chat-soon" role="dialog" aria-label="ThenFrame Assistant">
          <button type="button" className="tf-chat-soon-close" aria-label="Close" onClick={() => setOpen(false)}>
            ×
          </button>
          <span className="tf-eyebrow">ThenFrame Assistant</span>
          <h2>Coming soon</h2>
          <p>
            Our assistant will help you find your style and answer questions about
            Malay wedding customs. Until then, the studio is happy to help on WhatsApp.
          </p>
          <a className="tf-pill" href={WHATSAPP_URL} target="_blank" rel="noreferrer">
            Message us on WhatsApp
          </a>
        </section>
      )}
      <button
        type="button"
        className="tf-chat-button"
        aria-expanded={open}
        aria-label={open ? "Close" : "ThenFrame Assistant (coming soon)"}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? (
          "×"
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M4 5h16v11H9l-4 3v-3H4z" strokeLinejoin="round" />
            <path d="M8 9.5h8M8 12.5h5" strokeLinecap="round" />
          </svg>
        )}
      </button>
    </div>
  );
}
