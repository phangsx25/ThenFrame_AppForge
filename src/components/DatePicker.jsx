import { useEffect, useRef, useState } from "react";
import { localToday, longDate, monthDays, parseDate as parse } from "../lib/calendar";

// A small calendar for the enquiry form. Unlike the browser's date input it
// can grey out single days, so dates the studio has already booked cannot be
// picked. Values are "YYYY-MM-DD" strings, like a date input.
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function DatePicker({ id, value, onChange, min = localToday(), booked = [], describedBy, invalid }) {
  const [open, setOpen] = useState(false);
  const start = parse(value || min);
  const [view, setView] = useState({ year: start.getFullYear(), month: start.getMonth() });
  const box = useRef(null);
  const takenDays = new Set(booked);

  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (event.type === "keydown" ? event.key === "Escape" : !box.current?.contains(event.target))
        setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const minDate = parse(min);
  const atFirstMonth =
    view.year < minDate.getFullYear() ||
    (view.year === minDate.getFullYear() && view.month <= minDate.getMonth());
  const move = (step) => {
    const d = new Date(view.year, view.month + step, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };
  const title = new Date(view.year, view.month, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="tf-datepicker" ref={box}>
      <button
        id={id}
        type="button"
        className="tf-datepicker-toggle"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        onClick={() => setOpen(!open)}
      >
        <span className={value ? "" : "tf-datepicker-placeholder"}>
          {value ? longDate(value) : "Choose a date"}
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {open && (
        <div className="tf-datepicker-panel" role="dialog" aria-label="Choose the event date">
          <div className="tf-datepicker-head">
            <button type="button" onClick={() => move(-1)} disabled={atFirstMonth} aria-label="Previous month">
              ‹
            </button>
            <strong aria-live="polite">{title}</strong>
            <button type="button" onClick={() => move(1)} aria-label="Next month">
              ›
            </button>
          </div>
          <div className="tf-datepicker-grid">
            {WEEKDAYS.map((d) => (
              <span key={d} className="tf-datepicker-weekday" aria-hidden="true">
                {d}
              </span>
            ))}
            {monthDays(view.year, view.month).map((day, i) => {
              if (!day) return <span key={`b${i}`} />;
              const past = day < min;
              const taken = takenDays.has(day);
              return (
                <button
                  key={day}
                  type="button"
                  className={`tf-datepicker-day${taken ? " is-booked" : ""}${day === value ? " is-selected" : ""}`}
                  disabled={past || taken}
                  aria-pressed={day === value}
                  aria-label={`${longDate(day)}${taken ? ", already booked" : ""}`}
                  title={taken ? "Already booked" : undefined}
                  onClick={() => {
                    onChange(day);
                    setOpen(false);
                  }}
                >
                  {Number(day.slice(8))}
                </button>
              );
            })}
          </div>
          {booked.length > 0 && (
            <p className="tf-datepicker-note">
              <span className="tf-datepicker-key" aria-hidden="true" /> Already booked
            </p>
          )}
        </div>
      )}
    </div>
  );
}
