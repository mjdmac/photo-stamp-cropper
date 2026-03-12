/* ───────────────────────────────────────────
   Image loader with HEIC support
   ─────────────────────────────────────────
   Accepts any image file including iPhone
   HEIC/HEIF photos. Converts to a standard
   format before creating an HTMLImageElement.
   ─────────────────────────────────────────── */

import heic2any from 'heic2any';

/** File extensions / MIME types that need conversion. */
const HEIC_TYPES = ['image/heic', 'image/heif'];
const HEIC_EXTENSIONS = ['.heic', '.heif'];

/**
 * Check whether a File is HEIC/HEIF.
 * Some browsers report an empty MIME for HEIC,
 * so we also check the file extension.
 */
function isHeic(file) {
  if (HEIC_TYPES.includes(file.type.toLowerCase())) return true;
  const name = file.name.toLowerCase();
  return HEIC_EXTENSIONS.some((ext) => name.endsWith(ext));
}

/**
 * Check whether a File is any kind of image we can handle.
 * Standard browser images + HEIC/HEIF.
 */
export function isImageFile(file) {
  if (!file) return false;
  if (file.type.startsWith('image/')) return true;
  return isHeic(file);
}

/**
 * Load a File into an HTMLImageElement.
 * Converts HEIC → JPEG on the fly if needed.
 *
 * @param {File} file
 * @param {(status: string) => void} [onStatus]  Optional progress callback
 * @returns {Promise<HTMLImageElement>}
 */
export async function loadImageFile(file, onStatus) {
  let blob = file;

  if (isHeic(file)) {
    onStatus?.('Converting HEIC…');
    blob = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.92,
    });
    // heic2any can return an array for multi-frame; take the first
    if (Array.isArray(blob)) blob = blob[0];
  }

  onStatus?.('Loading…');

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    img.src = url;
  });
}
