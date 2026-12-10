import { useEffect, useRef, useState } from "react";
import { WHATSAPP_URL } from "../lib/site";
import { Icon } from "./UI";

// One floating button, bottom right. Hovering (or tapping on a phone) shows
// two choices: chat with the ThenFrame Assistant (US09, planned for Sprint 3,
// so it says "coming soon" for now) or book now (the enquiry form).
export default function ChatComingSoon() {
  const [menu, setMenu] = useState(false);
  const [chat, setChat] = useState(false);
  const box = useRef(null);
  const open = menu || chat;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      setChat(false);
    };
    const onClick = (e) => {
      if (box.current && !box.current.contains(e.target)) {
        setMenu(false);
        setChat(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onClick);
    };
  }, [open]);

  return (
    <div
      className={`tf-chat${menu ? " menu-open" : ""}`}
      ref={box}
      onMouseEnter={() => !chat && setMenu(true)}
      onMouseLeave={() => setMenu(false)}
    >
      {chat && (
        <section className="tf-chat-soon" role="dialog" aria-label="ThenFrame Assistant">
          <button type="button" className="tf-chat-soon-close" aria-label="Close" onClick={() => setChat(false)}>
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
      {menu && !chat && (
        <ul className="tf-chat-menu" id="tf-chat-menu">
          <li>
            <button
              type="button"
              onClick={() => {
                setMenu(false);
                setChat(true);
              }}
            >
              <Icon name="chat" size={18} />
              Chat with our assistant
            </button>
          </li>
          <li>
            <a href="#/contact" onClick={() => setMenu(false)}>
              <Icon name="whatsapp" size={18} />
              Book now
            </a>
          </li>
        </ul>
      )}
      <button
        type="button"
        className="tf-chat-button"
        aria-expanded={open}
        aria-controls="tf-chat-menu"
        aria-label={open ? "Close" : "Chat or book"}
        onClick={() => {
          if (chat) setChat(false);
          else setMenu((m) => !m);
        }}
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
