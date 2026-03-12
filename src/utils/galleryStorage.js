/* ───────────────────────────────────────────
   Gallery persistence (localStorage)
   ─────────────────────────────────────────── */

import { GALLERY_STORAGE_KEY } from './constants';

/** Load the gallery array from localStorage. */
export function loadGallery() {
  try {
    return JSON.parse(localStorage.getItem(GALLERY_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

/** Persist the gallery array to localStorage. */
export function saveGallery(gallery) {
  localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(gallery));
}

/** Trigger a browser download for a stamp. */
export function downloadStamp(stamp) {
  const a = document.createElement('a');
  a.href = stamp.dataUrl;
  a.download = `stamp-${stamp.id}.png`;
  a.click();
}
