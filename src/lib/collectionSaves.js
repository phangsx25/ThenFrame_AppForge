// Anonymous save counts (US12) and the admin's view of them (US11 AC5).
export const MOST_LOVED_MIN = 3;

// Counting must never stop a visitor saving an album, so failures are ignored.
export async function recordAlbumSave(client, albumId, saved) {
  if (!client) return;
  try {
    await client.rpc("record_album_save", { album_id: albumId, saved });
  } catch {
    // Offline or not configured: the album is still saved in this browser.
  }
}

export async function listMostLoved(client) {
  const { data, error } = await client.rpc("most_loved_collections");
  if (error) throw error;
  return data || [];
}

export async function listSaveCounts(client) {
  const { data, error } = await client.from("collection_saves").select("collection_id, saves");
  if (error) throw error;
  return Object.fromEntries((data || []).map((row) => [row.collection_id, row.saves]));
}

// Puts the public collections in Most Loved order with their counts. The tab
// only shows once at least three collections have saves (US12 AC5).
export function mostLovedCollections(ranking, collections) {
  const byId = new Map(collections.map((c) => [c.id, c]));
  return ranking
    .filter((row) => row.saves > 0 && byId.has(row.collection_id))
    .map((row) => ({ ...byId.get(row.collection_id), saves: row.saves }));
}
