import { useEffect, useState } from "react";
import { listCollections, listPhotos } from "./gallery";
import { removeSavedAlbums } from "./savedAlbums";

// Turns the saved album list (ids kept in this browser) into public albums
// with a cover photo. Albums that are now private or deleted are forgotten.
export function useSavedAlbumDetails(client, saved) {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    if (!client || !saved.length) return;
    listCollections(client)
      .then(async (publicAlbums) => {
        const ids = new Set(publicAlbums.map((c) => c.id));
        const gone = saved.filter((a) => !ids.has(a.id)).map((a) => a.id);
        if (gone.length) removeSavedAlbums(gone);
        const keep = publicAlbums.filter((c) => saved.some((a) => a.id === c.id));
        const withCovers = await Promise.all(
          keep.map(async (c) => {
            const photos = await listPhotos(client, c.id).catch(() => []);
            return { ...c, cover: photos.find((p) => p.url)?.url || null };
          }),
        );
        if (alive) setAlbums(withCovers);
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
