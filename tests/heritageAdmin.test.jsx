import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { heritageValues } from "../src/lib/heritage";
import { HeritageAdminPage } from "../src/components/HeritageAdminPage";

const base = { category: "Attire", title: " Songket ", summary: "A woven cloth.", body: "", image_url: "", sort_order: "2", source: "", reviewed_by: "", published: false };
const now = new Date("2026-12-10T08:00:00Z");

describe("heritage form values (US07)", () => {
  it("trims the text and saves an unchecked section as a draft", () => {
    const v = heritageValues(base, null, now);
    expect(v).toMatchObject({ title: "Songket", sort_order: 2, image_url: null, published: false, reviewed_by: null, reviewed_at: null });
  });

  it("refuses to publish without a source and a checker (AC7)", () => {
    expect(() => heritageValues({ ...base, published: true }, null, now)).toThrow(/source and who checked/);
    const v = heritageValues({ ...base, published: true, source: "JWN", reviewed_by: "Munif" }, null, now);
    expect(v.reviewed_at).toBe(now.toISOString());
  });

  it("keeps the review date when the same person edits it again", () => {
    const previous = { reviewed_by: "Munif", reviewed_at: "2026-12-01T00:00:00Z" };
    const v = heritageValues({ ...base, published: true, source: "JWN", reviewed_by: "Munif" }, previous, now);
    expect(v.reviewed_at).toBe("2026-12-01T00:00:00Z");
  });

  it("only accepts https image links", () => {
    expect(() => heritageValues({ ...base, image_url: "http://x.test/a.jpg" }, null, now)).toThrow(/https/);
  });
});

describe("heritage editor", () => {
  const rows = [
    { id: "1", category: "Attire", title: "Songket", summary: "Cloth", published: true, source: "JWN", reviewed_by: "Munif", reviewed_at: "2026-12-01T00:00:00Z", sort_order: 1 },
    { id: "2", category: "The ceremony", title: "Akad Nikah", summary: "Contract", published: false, source: "", reviewed_by: null, sort_order: 1 },
  ];
  function client() {
    const calls = [];
    const make = (table) => {
      let writing = false;
      const q = new Proxy({}, {
        get: (_, k) => {
          if (k === "then") return (r) => r({ data: writing ? rows[0] : rows, error: null });
          return vi.fn((...args) => {
            if (k === "update" || k === "insert") writing = true;
            calls.push([k, ...args, table]);
            return q;
          });
        },
      });
      return q;
    };
    return { client: { from: vi.fn(make) }, calls };
  }

  it("lists published and draft sections and loads one into the form to edit", async () => {
    const { client: c, calls } = client();
    render(<HeritageAdminPage client={c} />);
    expect(await screen.findByText("1 published · 1 drafts")).toBeVisible();
    fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]);
    expect(screen.getByLabelText("Title")).toHaveValue("Songket");
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Songket cloth" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(calls.some((x) => x[0] === "update" && x[1].title === "Songket cloth")).toBe(true));
    expect(calls.some((x) => x[0] === "eq" && x[1] === "id" && x[2] === "1")).toBe(true);
  });
});
