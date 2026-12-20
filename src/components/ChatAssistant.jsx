import { useEffect, useRef, useState } from "react";
import { MAX_CHAT_CHARS, QUESTIONS_PER_VISIT, askAssistant } from "../lib/assistant";
import { whatsappLink } from "../lib/site";
import { Icon } from "./UI";

const STARTERS = [
  "What packages do you offer?",
  "How do I book a date?",
  "Berapa harga pakej Akad?",
];

const WELCOME = {
  role: "assistant",
  text: "Hi! I'm the ThenFrame Assistant. Ask me about our packages, prices, add-ons or how to book. Anda juga boleh bertanya dalam Bahasa Melayu.",
  welcome: true,
};

// One floating button, bottom right. It opens a small menu: chat with the
// ThenFrame Assistant (US09) or book now (the enquiry form).
export default function ChatAssistant({ client }) {
  const [menu, setMenu] = useState(false);
  const [chat, setChat] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState(0);
  const box = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const open = menu || chat;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      setChat(false);
    };
    const onClick = (e) => {
      if (!chat && box.current && !box.current.contains(e.target)) setMenu(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onClick);
    };
  }, [open, chat]);
  useEffect(() => {
    if (chat) inputRef.current?.focus();
  }, [chat]);
  useEffect(() => {
    listRef.current?.scrollTo?.({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send(question) {
    const q = String(question || "").trim().slice(0, MAX_CHAT_CHARS);
    if (!q || busy) return;
    const userMessage = { role: "user", text: q };
    // AC6: after too many questions, continue on WhatsApp.
    if (asked >= QUESTIONS_PER_VISIT) {
      setMessages((m) => [
        ...m,
        userMessage,
        {
          role: "assistant",
          text: "You've asked a lot of questions! Please continue with the studio on WhatsApp.",
          handoff: true,
          question: q,
          failed: true,
        },
      ]);
      setText("");
      return;
    }
    const next = [...messages, userMessage];
    setMessages(next);
    setText("");
    setBusy(true);
    setAsked((n) => n + 1);
    try {
      if (!client) throw new Error("The assistant is resting right now. Please message the studio on WhatsApp.");
      const answer = await askAssistant(client, next);
      setMessages((m) => [...m, { role: "assistant", text: answer.reply, handoff: answer.handoff, question: q }]);
    } catch (e) {
      // AC5: a clear message and the WhatsApp button when the assistant is down.
      setMessages((m) => [...m, { role: "assistant", text: e.message, failed: true, handoff: true, question: q }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={`tf-chat${menu ? " menu-open" : ""}`}
      ref={box}
      onMouseEnter={() => !chat && setMenu(true)}
      onMouseLeave={() => setMenu(false)}
    >
      {chat && (
        <section className="tf-chat-panel" role="dialog" aria-label="ThenFrame Assistant">
          <header className="tf-chat-head">
            <div>
              <strong>ThenFrame Assistant</strong>
              <span>AI answers from the studio's FAQ · may make mistakes</span>
            </div>
            <button type="button" aria-label="Close chat" onClick={() => setChat(false)}>
              ×
            </button>
          </header>
          <details className="tf-chat-about">
            <summary>About this assistant &amp; terms of use</summary>
            <div>
              <p>
                <strong>What it's for.</strong> Quick answers about ThenFrame's packages, prices, add-ons, payment
                terms, delivery and how to book. It answers only from the studio's FAQ and the Packages page, in
                English or Bahasa Melayu.
              </p>
              <p>
                <strong>What it can't do.</strong> It can't check whether a date is free, take a booking or payment,
                give discounts or custom quotes, or change an existing booking. For these, and anything it isn't sure
                about, it will point you to the studio on WhatsApp.
              </p>
              <p>
                <strong>Terms of use.</strong>
              </p>
              <ul>
                <li>The assistant is an AI and can make mistakes. Its answers are a guide only.</li>
                <li>
                  Prices, dates and terms are confirmed only by the studio on WhatsApp. A date is booked only once the
                  deposit is paid.
                </li>
                <li>
                  Your questions are sent to Google Gemini to write the answer. The studio keeps a copy of each
                  question, with phone numbers and emails removed, to check and improve the assistant.
                </li>
                <li>Please don't share names, phone numbers, emails or other personal details in the chat.</li>
                <li>Each visit is limited to {QUESTIONS_PER_VISIT} questions, and the assistant may be unavailable at busy times.</li>
                <li>By using the assistant you agree to these terms.</li>
              </ul>
            </div>
          </details>
          <div className="tf-chat-list" ref={listRef} aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`tf-chat-msg ${m.role}${m.failed ? " failed" : ""}`}>
                <p>{m.text}</p>
                {m.handoff && (
                  <a
                    className="tf-chat-link"
                    href={whatsappLink(`Hi ThenFrame, I have a question: ${m.question || ""}`)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon name="whatsapp" size={15} />
                    Chat with the studio on WhatsApp
                  </a>
                )}
              </div>
            ))}
            {messages.length === 1 && (
              <div className="tf-chat-starters">
                {STARTERS.map((q) => (
                  <button type="button" key={q} onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
            {busy && (
              <div className="tf-chat-msg assistant typing" role="status">
                <p>Thinking…</p>
              </div>
            )}
          </div>
          <form
            className="tf-chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
          >
            <div className="tf-chat-row">
              <input
                ref={inputRef}
                value={text}
                maxLength={MAX_CHAT_CHARS}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ask about packages or booking…"
                aria-label="Your message"
              />
              <button type="submit" disabled={busy || !text.trim()}>
                Send
              </button>
            </div>
            <small>AI may make mistakes. Please don't share personal details here. Powered by Google Gemini.</small>
          </form>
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
