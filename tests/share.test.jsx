import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SavedPage, { SharedListPage } from "../src/components/SavedPage";
import { albumLink, shareLink, sharedIds, sharedListLink, usesShareSheet } from "../src/lib/share";
import { toggleSavedAlbum } from "../src/lib/savedAlbums";

vi.mock("../src/components/Layout", () => ({ Header: () => null }));
vi.mock("../src/components/UI", async (orig) => ({ ...(await orig()), Footer: () => null }));

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const GONE = "33333333-3333-4333-8333-333333333333";

function fakeClient(albums) {
  const chain = (rows) => {
    const q = { select: () => q, order: () => q, eq: () => q, then: (resolve) => resolve({ data: rows, error: null }) };
    return q;
  };
  return {
    from: (table) => chain(table === "gallery_collections" ? albums : []),
    storage: { from: () => ({ createSignedUrl: async () => ({ data: null, error: null }) }) },
  };
}
const albums = [
  { id: A, title: "Garden Akad", style: "Akad / Nikah", visibility: "public" },
  { id: B, title: "Songket Reception", style: "Reception", visibility: "public" },
];
const phone = { matchMedia: () => ({ matches: true }) };
const computer = { matchMedia: () => ({ matches: false }) };

describe("share links (US16)", () => {
  it("builds album and list links that open without logging in", () => {
    expect(albumLink(A)).toMatch(new RegExp(`#/portfolio/${A}$`));
    expect(sharedListLink([A, B])).toMatch(new RegExp(`#/shared/${A},${B}$`));
  });

  it("reads only real album ids from a shared link", () => {
    expect(sharedIds(`/shared/${A},${B},${A},nonsense,<script>`)).toEqual([A, B]);
    expect(sharedIds("/shared/")).toEqual([]);
  });

  it("opens the share sheet on phones and copies the link on computers (AC01)", async () => {
    const share = vi.fn().mockResolvedValue();
    const writeText = vi.fn().mockResolvedValue();
    expect(usesShareSheet({ share }, phone)).toBe(true);
    expect(await shareLink({ url: "u" }, { share, clipboard: { writeText } }, phone)).toBe("shared");
    expect(share).toHaveBeenCalledWith({ title: undefined, text: undefined, url: "u" });
    expect(await shareLink({ url: "u" }, { share, clipboard: { writeText } }, computer)).toBe("copied");
    expect(writeText).toHaveBeenCalledWith("u");
  });

  it("does nothing when the visitor closes the share sheet", async () => {
    const share = vi.fn().mockRejectedValue(Object.assign(new Error("x"), { name: "AbortError" }));
    const writeText = vi.fn();
    expect(await shareLink({ url: "u" }, { share, clipboard: { writeText } }, phone)).toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });
});

describe("Share my list and the shared list page (US16)", () => {
  beforeEach(() => window.localStorage.clear());

  it("copies a link to the saved list and says Link copied (AC01, AC02)", async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
    albums.forEach(toggleSavedAlbum);
    render(<SavedPage client={fakeClient(albums)} auth={{}} />);
    fireEvent.click(await screen.findByRole("button", { name: "Share my list" }));
    expect(await screen.findByText("Link copied")).toBeVisible();
    expect(writeText.mock.calls[0][0]).toMatch(/#\/shared\//);
    expect(writeText.mock.calls[0][0]).toContain(A);
    expect(writeText.mock.calls[0][0]).toContain(B);
  });

  it("asks to save albums first when nothing is saved (AC03)", () => {
    render(<SavedPage client={fakeClient(albums)} auth={{}} />);
    expect(screen.getByText("You haven’t saved any albums yet.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Explore the portfolio" })).toHaveAttribute("href", "#/portfolio");
    expect(screen.queryByRole("button", { name: "Share my list" })).toBeNull();
  });

  it("opens the shared albums for anyone, and flags one that is gone (AC02, AC04)", async () => {
    render(<SharedListPage client={fakeClient(albums)} auth={{}} route={`/shared/${B},${GONE},${A}`} />);
    expect(await screen.findByText("Songket Reception")).toBeVisible();
    expect(screen.getByText("Garden Akad")).toBeVisible();
    expect(screen.getByText("1 album in this list is no longer available.")).toBeVisible();
    // Opening a shared list does not change the visitor's own saved list.
    expect(window.localStorage.length).toBe(0);
  });

  it("says the albums are no longer available when none are public (AC04)", async () => {
    render(<SharedListPage client={fakeClient(albums)} auth={{}} route={`/shared/${GONE}`} />);
    expect(await screen.findByText("These albums are no longer available.")).toBeVisible();
  });
});
