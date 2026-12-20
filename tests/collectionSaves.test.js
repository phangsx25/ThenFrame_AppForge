import { describe, expect, it, vi } from "vitest";
import { listMostLoved, listSaveCounts, mostLovedCollections, recordAlbumSave } from "../src/lib/collectionSaves";

describe("save counts (US12, US11 AC5)", () => {
  it("records a save and an unsave", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: null });
    await recordAlbumSave({ rpc }, "a1", true);
    await recordAlbumSave({ rpc }, "a1", false);
    expect(rpc).toHaveBeenNthCalledWith(1, "record_album_save", { album_id: "a1", saved: true });
    expect(rpc).toHaveBeenNthCalledWith(2, "record_album_save", { album_id: "a1", saved: false });
  });

  it("never stops saving when counting fails or there is no connection", async () => {
    await expect(recordAlbumSave({ rpc: vi.fn().mockRejectedValue(new Error("offline")) }, "a1", true)).resolves.toBeUndefined();
    await expect(recordAlbumSave(null, "a1", true)).resolves.toBeUndefined();
  });

  it("reads the Most Loved ranking", async () => {
    const rows = [{ collection_id: "a1", saves: 4 }];
    const rpc = vi.fn().mockResolvedValue({ data: rows, error: null });
    expect(await listMostLoved({ rpc })).toEqual(rows);
    expect(rpc).toHaveBeenCalledWith("most_loved_collections");
  });

  it("maps admin save counts by collection", async () => {
    const select = vi.fn().mockResolvedValue({ data: [{ collection_id: "a1", saves: 2 }], error: null });
    expect(await listSaveCounts({ from: () => ({ select }) })).toEqual({ a1: 2 });
  });

  it("orders public collections by saves and drops missing or zero ones", () => {
    const collections = [
      { id: "a1", title: "One" },
      { id: "a2", title: "Two" },
    ];
    const ranking = [
      { collection_id: "a2", saves: 5 },
      { collection_id: "gone", saves: 9 },
      { collection_id: "a1", saves: 0 },
    ];
    expect(mostLovedCollections(ranking, collections)).toEqual([{ id: "a2", title: "Two", saves: 5 }]);
  });
});
