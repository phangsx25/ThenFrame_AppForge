import { beforeEach, describe, expect, it } from "vitest";
import { readSavedAlbums, removeSavedAlbums, toggleSavedAlbum } from "../src/lib/savedAlbums";

describe("saved reference albums (US05)", () => {
  beforeEach(() => window.localStorage.clear());

  it("saves and unsaves an album in this browser", () => {
    toggleSavedAlbum({ id: "a1", title: "Reception", style: "Reception" });
    expect(readSavedAlbums()).toEqual([{ id: "a1", title: "Reception", style: "Reception" }]);
    toggleSavedAlbum({ id: "a1", title: "Reception" });
    expect(readSavedAlbums()).toEqual([]);
  });

  it("drops albums that are no longer available", () => {
    toggleSavedAlbum({ id: "a1", title: "One" });
    toggleSavedAlbum({ id: "a2", title: "Two" });
    removeSavedAlbums(["a1"]);
    expect(readSavedAlbums().map((a) => a.id)).toEqual(["a2"]);
  });

  it("ignores corrupted storage", () => {
    window.localStorage.setItem("thenframe.savedAlbums", "{not json");
    expect(readSavedAlbums()).toEqual([]);
  });
});
