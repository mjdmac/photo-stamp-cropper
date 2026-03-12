/* ───────────────────────────────────────────
   Pure utility functions (no side-effects)
   ─────────────────────────────────────────── */

/** Clamp a value between lo and hi. */
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Euclidean distance between two {x,y} points. */
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
