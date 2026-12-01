import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SavedPage from "../src/components/SavedPage";
import { readSavedAlbums, toggleSavedAlbum } from "../src/lib/savedAlbums";

// Minimal Supabase stand-in: two public albums, no photos.
function fakeClient(albums) {
  const query = (rows) => {
    const chain = {
      select: () => chain,
      order: () => chain,
      eq: () => chain,
      then: (resolve) => resolve({ data: rows, error: null }),
    };
    return chain;
  };
  return {
    from: vi.fn((table) => query(table === "gallery_collections" ? albums : [])),
    storage: { from: () => ({ createSignedUrl: async () => ({ data: null, error: null }) }) },
  };
}

const auth = { isAdmin: false };

describe("Saved albums page", () => {
  beforeEach(() => window.localStorage.clear());

  it("shows a prompt when nothing is saved", () => {
    render(<SavedPage client={fakeClient([])} auth={auth} />);
    expect(screen.getByText("You haven’t saved any albums yet.")).toBeVisible();
  });

  it("lists saved public albums, removes one, and books with the rest", async () => {
    const albums = [
      { id: "a1", title: "Reception – Sarah", style: "Reception", visibility: "public" },
      { id: "a2", title: "Akad – Aina", style: "Akad / Nikah", visibility: "public" },
    ];
    albums.forEach(toggleSavedAlbum);
    toggleSavedAlbum({ id: "gone", title: "Now private" });
    render(<SavedPage client={fakeClient(albums)} auth={auth} />);

    expect(await screen.findByText("Reception – Sarah")).toBeVisible();
    expect(screen.queryByText("Now private")).not.toBeInTheDocument();
    expect(readSavedAlbums().map((a) => a.id)).toEqual(["a1", "a2"]);
    expect(screen.getByRole("link", { name: "Book your date with these" })).toHaveAttribute(
      "href",
      "#/contact/saved",
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]);
    expect(screen.queryByText("Reception – Sarah")).not.toBeInTheDocument();
    expect(readSavedAlbums().map((a) => a.id)).toEqual(["a2"]);
  });
});
