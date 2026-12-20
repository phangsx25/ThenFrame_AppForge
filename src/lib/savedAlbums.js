import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { recordAlbumSave } from "./collectionSaves";

// Albums a visitor saves while browsing (♡). Kept in this browser only, so no
// account is needed. Shown on the enquiry form as reference choices.
const KEY = "thenframe.savedAlbums";
const EVENT = "thenframe:saved-albums";

export function readSavedAlbums() {
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    return Array.isArray(list)
      ? list.filter((a) => a && typeof a.id === "string" && typeof a.title === "string")
      : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage can be unavailable (private mode); saving simply does not persist.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function toggleSavedAlbum(collection) {
  const list = readSavedAlbums();
  const wasSaved = list.some((a) => a.id === collection.id);
  const next = wasSaved
    ? list.filter((a) => a.id !== collection.id)
    : [...list, { id: collection.id, title: collection.title, style: collection.style || "" }];
  write(next);
  // US12: update the anonymous count in the background.
  void recordAlbumSave(supabase, collection.id, !wasSaved);
  return next;
}

export function removeSavedAlbums(ids) {
  write(readSavedAlbums().filter((a) => !ids.includes(a.id)));
}

export function useSavedAlbums() {
  const [saved, setSaved] = useState(readSavedAlbums);
  useEffect(() => {
    const sync = () => setSaved(readSavedAlbums());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return saved;
}
