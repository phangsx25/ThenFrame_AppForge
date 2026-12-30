import { useSyncExternalStore } from "react";
import { MS } from "./i18n-ms";

// US14: English / Bahasa Melayu. The English text is the key, so any text
// without a Malay translation yet simply shows in English (AC05): never a
// blank and never a key name. Stored values (event types, statuses) stay in
// English; only what the visitor sees is translated.

export const LANGS = ["en", "ms"];
const KEY = "tf-lang";
const EVENT = "tf-lang-change";

function readLang() {
  try {
    return window.localStorage.getItem(KEY) === "ms" ? "ms" : "en";
  } catch {
    return "en";
  }
}

let current = typeof window === "undefined" ? "en" : readLang();

export function getLang() {
  return current;
}

export function setLang(lang) {
  current = lang === "ms" ? "ms" : "en";
  try {
    window.localStorage.setItem(KEY, current);
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
  if (typeof document !== "undefined") document.documentElement.lang = current;
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback) {
  const onStorage = (e) => {
    if (e.key === KEY) {
      current = readLang();
      callback();
    }
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

// The current language; components using it re-render when it changes.
export function useLang() {
  return useSyncExternalStore(subscribe, getLang, () => "en");
}

// The studio's admin pages stay in English whatever the visitor chose on the
// public website (US14 scope: public pages only).
let englishOnly = false;
export function setEnglishOnly(on) {
  englishOnly = Boolean(on);
}

// Translate one English text. `{name}` placeholders are filled from `vars`.
export function t(text, vars, lang = current) {
  const out = (!englishOnly && lang === "ms" && MS[text]) || text;
  return vars ? out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : out;
}

if (typeof document !== "undefined") document.documentElement.lang = current;
