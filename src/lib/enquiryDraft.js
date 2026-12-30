// US15: the enquiry form is saved on this device as the visitor types, so a
// closed tab or a lost connection does not lose it. The draft never leaves
// the device, is kept for 30 days, and is deleted once the enquiry is sent.

export const DRAFT_KEY = "thenframe.enquiryDraft";
export const DRAFT_DAYS = 30;

const browserStorage = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

// True when the visitor has typed or chosen anything worth keeping.
export function hasContent(draft) {
  if (!draft) return false;
  const fields = Object.values(draft.form || {}).some((value) => String(value ?? "").trim() !== "");
  return fields || (draft.addOns || []).length > 0 || (draft.chosen || []).length > 0;
}

export function saveDraft(draft, { storage = browserStorage(), now = new Date() } = {}) {
  if (!storage) return;
  try {
    if (!hasContent(draft)) {
      storage.removeItem(DRAFT_KEY);
      return;
    }
    storage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, savedAt: now.toISOString() }));
  } catch {
    // Storage full or blocked (private browsing): the form still works.
  }
}

// The saved draft, or null when there is none, it is unreadable, or it is
// older than DRAFT_DAYS (then it is deleted).
export function loadDraft({ storage = browserStorage(), now = new Date() } = {}) {
  if (!storage) return null;
  try {
    const draft = JSON.parse(storage.getItem(DRAFT_KEY) || "null");
    if (!draft || !draft.savedAt) return null;
    const age = now.getTime() - new Date(draft.savedAt).getTime();
    if (!(age >= 0) || age > DRAFT_DAYS * 24 * 3600 * 1000 || !hasContent(draft)) {
      storage.removeItem(DRAFT_KEY);
      return null;
    }
    return draft;
  } catch {
    try {
      storage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    return null;
  }
}

export function clearDraft({ storage = browserStorage() } = {}) {
  try {
    storage?.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}
