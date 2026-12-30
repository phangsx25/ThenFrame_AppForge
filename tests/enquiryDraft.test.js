import { describe, expect, it } from "vitest";
import { DRAFT_KEY, clearDraft, hasContent, loadDraft, saveDraft } from "../src/lib/enquiryDraft";

function memory() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
    data,
  };
}

describe("enquiry draft on this device (US15)", () => {
  const draft = { form: { name: "Aina", phone: "" }, addOns: [], chosen: [] };

  it("keeps what was typed and gives it back", () => {
    const storage = memory();
    saveDraft(draft, { storage, now: new Date("2027-01-01T00:00:00Z") });
    const back = loadDraft({ storage, now: new Date("2027-01-02T00:00:00Z") });
    expect(back.form.name).toBe("Aina");
    expect(back.savedAt).toBe("2027-01-01T00:00:00.000Z");
  });

  it("keeps a draft for 30 days, then deletes it", () => {
    const storage = memory();
    saveDraft(draft, { storage, now: new Date("2027-01-01T00:00:00Z") });
    expect(loadDraft({ storage, now: new Date("2027-01-30T23:00:00Z") })).not.toBeNull();
    expect(loadDraft({ storage, now: new Date("2027-02-01T00:00:00Z") })).toBeNull();
    expect(storage.data.has(DRAFT_KEY)).toBe(false);
  });

  it("saves nothing for an empty form, and removes an old draft then", () => {
    const storage = memory();
    saveDraft(draft, { storage });
    saveDraft({ form: { name: " " }, addOns: [], chosen: [] }, { storage });
    expect(storage.data.has(DRAFT_KEY)).toBe(false);
    expect(hasContent({ form: {}, addOns: ["Album"], chosen: [] })).toBe(true);
  });

  it("clears the draft once the enquiry is sent", () => {
    const storage = memory();
    saveDraft(draft, { storage });
    clearDraft({ storage });
    expect(loadDraft({ storage })).toBeNull();
  });

  it("ignores a broken draft and works without storage", () => {
    const storage = memory();
    storage.setItem(DRAFT_KEY, "{not json");
    expect(loadDraft({ storage })).toBeNull();
    expect(loadDraft({ storage: null })).toBeNull();
    expect(() => saveDraft(draft, { storage: null })).not.toThrow();
  });
});
