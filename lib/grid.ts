/**
 * The curvilinear grid shared by the background and the Snake game.
 * Grid node (q, r) sits at base position ((q - PAD) * SPACING, (r - PAD) * SPACING)
 * in viewport pixels, then gets bent by `warp`.
 */
export const SPACING = 32;
export const PAD = 2; // extra rows/cols beyond the edges so bent lines never show a gap
export const WARP = 22; // how far (px) the grid bends

/** Smooth warp: a few low-frequency waves, slowly drifting with time. */
export function warp(gx: number, gy: number, t: number, still = false): [number, number] {
  const s = still ? 0 : t * 0.00006;
  const dx = Math.sin(gy * 0.0042 + s * 1.3) * 0.6 + Math.sin((gx + gy) * 0.0023 - s) * 0.4;
  const dy = Math.sin(gx * 0.0037 - s * 1.1) * 0.6 + Math.cos((gx - gy) * 0.0021 + s * 0.8) * 0.4;
  return [gx + dx * WARP, gy + dy * WARP];
}

/** How the grid bulges away from the cursor. */
export const CURSOR_RADIUS = 135;
export const CURSOR_PUSH = 9;

/** Offset of a point (x, y) pushed away from the cursor at (mx, my). */
export function cursorPush(x: number, y: number, mx: number, my: number): [number, number, number] {
  const dx = x - mx, dy = y - my;
  const d = Math.sqrt(dx * dx + dy * dy) || 1;
  if (d >= CURSOR_RADIUS) return [0, 0, 0];
  const f = 1 - d / CURSOR_RADIUS;
  return [(dx / d) * f * f * CURSOR_PUSH, (dy / d) * f * f * CURSOR_PUSH, f];
}
