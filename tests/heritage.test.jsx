import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { groupHeritage, listHeritage } from "../src/lib/heritage";
import { HeritagePage } from "../src/components/HeritagePage";

const rows = [
  { id: "2", category: "The ceremony", title: "Akad nikah", summary: "The solemnisation.", body: "", sort_order: 1, source: "JAKIM", reviewed_by: "Studio", reviewed_at: "2026-12-05T00:00:00Z" },
  { id: "1", category: "Before the wedding", title: "Merisik", summary: "A first visit.", body: "Details.", sort_order: 2, source: "Book", reviewed_by: "Studio", reviewed_at: "2026-12-05T00:00:00Z" },
  { id: "3", category: "Before the wedding", title: "Berinai", summary: "Henna nights.", body: "", sort_order: 1, source: "Book", reviewed_by: "Studio", reviewed_at: "2026-12-05T00:00:00Z" },
];

function clientWith(data, error = null) {
  const q = { select: vi.fn(() => q), eq: vi.fn(() => q), order: vi.fn(() => q), then: (r) => r({ data, error }) };
  return { client: { from: vi.fn(() => q) }, q };
}

describe("heritage guide (US07)", () => {
  it("asks only for published sections, in order", async () => {
    const { client, q } = clientWith(rows);
    await expect(listHeritage(client)).resolves.toBe(rows);
    expect(client.from).toHaveBeenCalledWith("heritage_sections");
    expect(q.eq).toHaveBeenCalledWith("published", true);
  });

  it("groups sections in the guide's order and sorts within each group", () => {
    const groups = groupHeritage(rows);
    expect(groups.map((g) => g.category)).toEqual(["Before The Wedding", "The Ceremony"]);
    expect(groups[0].sections.map((s) => s.title)).toEqual(["Berinai", "Merisik"]);
  });

  it("shows the sections without logging in, and keeps the source off the page", async () => {
    const { client } = clientWith(rows);
    render(<HeritagePage client={client} auth={{ session: null }} />);
    expect(await screen.findByRole("heading", { name: "Merisik" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Before The Wedding" })).toBeVisible();
    expect(screen.queryByText(/Source:/)).toBeNull();
  });

  it("keeps the topic tabs when nothing is published yet", async () => {
    const { client } = clientWith([]);
    render(<HeritagePage client={client} auth={{ session: null }} />);
    await screen.findByRole("button", { name: "All" });
    for (const tab of ["All", "Before The Wedding", "The Ceremony", "The Celebration", "Attire"])
      expect(screen.getByRole("button", { name: tab })).toBeVisible();
    expect(await screen.findByText("These stories are still being written.")).toBeVisible();
  });

  it("says so when the chosen topic has no published sections", async () => {
    const { client } = clientWith(rows);
    render(<HeritagePage client={client} auth={{ session: null }} />);
    await screen.findByRole("heading", { name: "Merisik" });
    fireEvent.click(screen.getByRole("button", { name: "Attire" }));
    expect(screen.getByText("Nothing in this topic yet.")).toBeVisible();
    expect(screen.queryByText("These stories are still being written.")).not.toBeInTheDocument();
  });

  it("filters by topic", async () => {
    const { client } = clientWith(rows);
    render(<HeritagePage client={client} auth={{ session: null }} />);
    await screen.findByRole("heading", { name: "Merisik" });
    fireEvent.click(screen.getByRole("button", { name: "The Ceremony" }));
    expect(screen.getByRole("heading", { name: "Akad nikah" })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Merisik" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Attire" }));
    expect(screen.queryByRole("heading", { name: "Akad nikah" })).not.toBeInTheDocument();
  });

  it("shows an error if the guide cannot load", async () => {
    const { client } = clientWith(null, { message: "Network error" });
    render(<HeritagePage client={client} auth={{ session: null }} />);
    expect(await screen.findByText("Network error")).toBeVisible();
  });
});

describe("heritage topics are free text (US08)", () => {
  it("title-cases the topic and title, and adds new topics after the main four", async () => {
    const { heritageValues, groupHeritage } = await import("../src/lib/heritage.js");
    const v = heritageValues({ category: "wedding food", title: "nasi minyak", summary: "Rice." });
    expect(v.category).toBe("Wedding Food");
    expect(v.title).toBe("Nasi Minyak");
    const groups = groupHeritage([
      { id: "a", category: "Wedding Food", sort_order: 1 },
      { id: "b", category: "Attire", sort_order: 1 },
      { id: "c", category: "before the wedding", sort_order: 1 },
    ]);
    expect(groups.map((g) => g.category)).toEqual(["Before The Wedding", "Attire", "Wedding Food"]);
  });
});
