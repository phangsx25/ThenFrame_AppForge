// US16: share an album, or the whole saved list, with family.

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const MAX_SHARED = 30;

const base = () => `${window.location.origin}${window.location.pathname}`;

export function albumLink(id) {
  return `${base()}#/portfolio/${id}`;
}

// The saved list travels in the link itself, so nothing is stored and the
// family member needs no account.
export function sharedListLink(ids) {
  return `${base()}#/shared/${ids.slice(0, MAX_SHARED).join(",")}`;
}

// Album ids from a "#/shared/<id>,<id>" route: only real ids, no repeats.
export function sharedIds(route) {
  const part = String(route || "").split("/")[2] || "";
  const ids = decodeURIComponent(part)
    .split(",")
    .map((id) => id.trim())
    .filter((id) => ID.test(id));
  return [...new Set(ids)].slice(0, MAX_SHARED);
}

// Phones open the share sheet; computers copy the link (US16 AC01).
export function usesShareSheet(nav = navigator, win = window) {
  return Boolean(nav.share) && Boolean(win.matchMedia?.("(pointer: coarse)").matches);
}

// Returns "shared", "copied" or "cancelled". Throws only when the link can be
// neither shared nor copied, so the page can show it to copy by hand.
export async function shareLink({ title, text, url }, nav = navigator, win = window) {
  if (usesShareSheet(nav, win)) {
    try {
      await nav.share({ title, text, url });
      return "shared";
    } catch (e) {
      if (e?.name === "AbortError") return "cancelled";
    }
  }
  await nav.clipboard.writeText(url);
  return "copied";
}
