import { useEffect, useState } from "react";
import { listCollections, listPhotos } from "./gallery";
import { removeSavedAlbums } from "./savedAlbums";

// Public albums for a list of ids, in that order, each with a cover photo.
// `missing` holds the ids that are no longer public (private or deleted).
export async function loadAlbumDetails(client, ids) {
  const publicAlbums = await listCollections(client);
  const byId = new Map(publicAlbums.map((c) => [c.id, c]));
  const keep = ids.filter((id) => byId.has(id)).map((id) => byId.get(id));
  const albums = await Promise.all(
    keep.map(async (c) => {
      const photos = await listPhotos(client, c.id).catch(() => []);
      return { ...c, cover: photos.find((p) => p.url)?.url || null };
    }),
  );
  return { albums, missing: ids.filter((id) => !byId.has(id)) };
}

// Turns the saved album list (ids kept in this browser) into public albums
// with a cover photo. Albums that are now private or deleted are forgotten.
export function useSavedAlbumDetails(client, saved) {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    if (!client || !saved.length) return;
    loadAlbumDetails(
      client,
      saved.map((a) => a.id),
    )
      .then(({ albums: found, missing }) => {
        if (missing.length) removeSavedAlbums(missing);
        if (alive) setAlbums(found);
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [client, saved]);
  // Hide anything unsaved since the last load straight away.
  const visible = albums.filter((album) => saved.some((a) => a.id === album.id));
  return { albums: visible, loading: Boolean(client && saved.length && loading) };
}

// US16: the albums in a shared list link, for anyone who opens it.
export function useSharedAlbums(client, ids) {
  const key = ids.join(",");
  const [state, setState] = useState({ albums: [], missing: [], loading: true, error: "" });
  useEffect(() => {
    let alive = true;
    const list = key ? key.split(",") : [];
    if (!client || !list.length) return;
    loadAlbumDetails(client, list)
      .then((found) => alive && setState({ ...found, loading: false, error: "" }))
      .catch((e) => alive && setState({ albums: [], missing: [], loading: false, error: e.message }));
    return () => {
      alive = false;
    };
  }, [client, key]);
  // Nothing to load: an empty link, or no connection.
  if (!client || !key) return { albums: [], missing: [], loading: false, error: "" };
  return state;
}
