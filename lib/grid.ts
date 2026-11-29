/**
 * The curvilinear grid shared by the background and the Snake game.
 * Grid node (q, r) sits at base position ((q - PAD) * SPACING, (r - PAD) * SPACING)
 * in viewport pixels, then gets bent by `warp`.
 */
export const SPACING = 32;
export const PAD = 4; // extra rows/cols beyond the edges so bent lines never show a gap
export const WARP = 22; // how far (px) the big waves bend the grid
export const NOISE = 14; // how far (px) the random wobble moves it
/** Worst-case distance (px) a point moves at full strength (measured across the screen and time). */
export const MAX_SHIFT = 75;

// ---- strength: full on wide screens, gentler on narrow ones so nothing bends off a phone screen
let strength = 1;
const updateStrength = () => {
  strength = Math.min(1, Math.max(0.45, window.innerWidth / 1100));
};
if (typeof window !== "undefined") {
  updateStrength();
  window.addEventListener("resize", updateStrength);
}
/** 0.45..1: how strongly the grid bends at the current screen width. */
export const gridStrength = () => strength;

// ---- smooth value noise (seeded, so every canvas computes the same grid)
const PERM = (() => {
  const a = Array.from({ length: 256 }, (_, i) => i);
  let seed = 1337;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  const p = new Uint8Array(512);
  for (let i = 0; i < 512; i++) p[i] = a[i & 255];
  return p;
})();
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const hash = (i: number, j: number) => PERM[PERM[i & 255] + (j & 255)] / 127.5 - 1;
function valueNoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const u = fade(x - xi), v = fade(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
}
/** Two octaves: broad lumps plus finer ripples. Roughly -1..1. */
const fbm = (x: number, y: number) => valueNoise(x, y) * 0.65 + valueNoise(x * 2.07 + 17.3, y * 2.07 - 9.1) * 0.35;

// ---- slow swirls that drift around and twist the grid near them
const SWIRLS = [
  { cx: 380, cy: 300, ax: 260, ay: 160, fx: 0.7, fy: 0.9, radius: 230, twist: 0.32, phase: 0 },
  { cx: 1080, cy: 620, ax: 300, ay: 220, fx: 0.5, fy: 0.6, radius: 280, twist: -0.28, phase: 2.1 },
  { cx: 760, cy: 1100, ax: 340, ay: 200, fx: 0.4, fy: 0.8, radius: 260, twist: 0.25, phase: 4.2 },
];

/**
 * Where grid point (gx, gy) is drawn at time t: big sine waves, random noise,
 * drifting swirls and a gentle breathing shear. With `still`, it's frozen at t = 0.
 */
export function warp(gx: number, gy: number, t: number, still = false): [number, number] {
  const s = still ? 0 : t * 0.00006;

  // big, slow waves
  const wx = Math.sin(gy * 0.0042 + s * 1.3) * 0.6 + Math.sin((gx + gy) * 0.0023 - s) * 0.4;
  const wy = Math.sin(gx * 0.0037 - s * 1.1) * 0.6 + Math.cos((gx - gy) * 0.0021 + s * 0.8) * 0.4;

  // random wobble, drifting through the noise field
  const nx = fbm(gx * 0.0036 + s * 2.6, gy * 0.0036 - s * 1.9);
  const ny = fbm(gx * 0.0036 - s * 2.2 + 41.7, gy * 0.0036 + s * 2.4 + 63.2);

  let x = gx + wx * WARP + nx * NOISE;
  let y = gy + wy * WARP + ny * NOISE;

  // swirls: rotate points around each drifting centre, strongest at the middle
  for (const w of SWIRLS) {
    const cx = w.cx + Math.sin(s * w.fx + w.phase) * w.ax;
    const cy = w.cy + Math.cos(s * w.fy + w.phase) * w.ay;
    const dx = x - cx, dy = y - cy;
    const d2 = (dx * dx + dy * dy) / (w.radius * w.radius);
    if (d2 > 6) continue; // too far away to matter
    const a = w.twist * Math.sin(s * 1.7 + w.phase) * Math.exp(-d2);
    const cos = Math.cos(a), sin = Math.sin(a);
    x = cx + dx * cos - dy * sin;
    y = cy + dx * sin + dy * cos;
  }

  // breathing shear: the whole mesh leans gently one way, then the other
  x += (y - 450) * 0.018 * Math.sin(s * 0.9);
  y += (x - 700) * 0.012 * Math.sin(s * 0.7 + 1.3);

  return [gx + (x - gx) * strength, gy + (y - gy) * strength];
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
