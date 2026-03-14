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
export async function downloadStamp(stamp) {
  const url = stamp.dataUrl;
  const filename = `stamp-${stamp.cloudinaryId}.png`;

  // Data URLs can be downloaded directly
  if (url.startsWith('data:')) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    return;
  }

  // Cloudinary URLs need fetch → blob to avoid CORS download issues
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(blobUrl);
  } catch {
    // Fallback: open in new tab
    window.open(url, '_blank');
  }
}