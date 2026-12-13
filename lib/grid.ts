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
export const MAX_SHIFT = 86;

// ---- viewport & strength: full on wide screens, gentler on narrow ones so nothing bends off a phone screen
let strength = 1;
let viewW = 1280;
let viewH = 800;
const updateViewport = () => {
  viewW = window.innerWidth || 1280;
  viewH = window.innerHeight || 800;
  strength = Math.min(1, Math.max(0.45, viewW / 1100));
};
if (typeof window !== "undefined") {
  updateViewport();
  window.addEventListener("resize", updateViewport);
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

// ---- drifting whirlpools that twist the grid and drive swirling wind currents
const WHIRLPOOL_PINCH = 0.085; // subtle inward pull toward each whirlpool eye
const WHIRLPOOL_DEFS = [
  { u: 0.22, v: 0.28, au: 0.14, av: 0.14, fx: 0.65, fy: 0.85, radius: 215, dir: 1 as const, twist: 0.42, spin: 0.0014, pulse: 0.00024, phase: 0.4 },
  { u: 0.78, v: 0.48, au: 0.14, av: 0.18, fx: 0.5, fy: 0.65, radius: 240, dir: -1 as const, twist: 0.4, spin: 0.0012, pulse: 0.00019, phase: 2.5 },
  { u: 0.44, v: 0.82, au: 0.18, av: 0.12, fx: 0.45, fy: 0.75, radius: 225, dir: 1 as const, twist: 0.37, spin: 0.0013, pulse: 0.00027, phase: 4.6 },
];

export type Whirlpool = {
  x: number;
  y: number;
  radius: number;
  dir: 1 | -1;
  intensity: number;
  twist: number;
  spin: number;
  phase: number;
};

// cached per timestamp so warp() and the wind renderer share one calculation per frame
const cachedWhirlpools: Whirlpool[] = WHIRLPOOL_DEFS.map((w) => ({
  x: 0,
  y: 0,
  radius: w.radius,
  dir: w.dir,
  intensity: 0.7,
  twist: w.twist,
  spin: w.spin,
  phase: w.phase,
}));
let cacheT = NaN;
let cacheStill = false;
let cacheW = -1;
let cacheH = -1;

/** Current positions, radii, and gust intensities of the drifting whirlpools. */
export function whirlpools(t: number, still = false): readonly Whirlpool[] {
  if (t === cacheT && still === cacheStill && viewW === cacheW && viewH === cacheH) {
    return cachedWhirlpools;
  }
  cacheT = t;
  cacheStill = still;
  cacheW = viewW;
  cacheH = viewH;

  const s = still ? 0 : t * 0.00006;
  const rScale = 0.68 + 0.32 * strength;
  for (let i = 0; i < WHIRLPOOL_DEFS.length; i++) {
    const def = WHIRLPOOL_DEFS[i];
    const out = cachedWhirlpools[i];
    out.x = (def.u + Math.sin(s * def.fx + def.phase) * def.au) * viewW;
    out.y = (def.v + Math.cos(s * def.fy + def.phase) * def.av) * viewH;
    out.radius = def.radius * rScale;
    out.intensity = still ? 0.72 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * def.pulse + def.phase));
  }
  return cachedWhirlpools;
}

/**
 * Where grid point (gx, gy) is drawn at time t: big sine waves, random noise,
 * drifting whirlpools and a gentle breathing shear. With `still`, it's frozen at t = 0.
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

  // whirlpools: twist and gently draw points inward around each drifting eye
  const active = whirlpools(t, still);
  for (let i = 0; i < active.length; i++) {
    const w = active[i];
    const dx = x - w.x, dy = y - w.y;
    const d2 = (dx * dx + dy * dy) / (w.radius * w.radius);
    if (d2 > 6) continue; // too far away to matter
    const falloff = Math.exp(-d2);
    const a = w.dir * w.twist * w.intensity * falloff;
    const scale = 1 - WHIRLPOOL_PINCH * w.intensity * falloff;
    const cos = Math.cos(a) * scale, sin = Math.sin(a) * scale;
    x = w.x + dx * cos - dy * sin;
    y = w.y + dx * sin + dy * cos;
  }

  // breathing shear: the whole mesh leans gently one way, then the other
  x += (y - viewH * 0.5) * 0.018 * Math.sin(s * 0.9);
  y += (x - viewW * 0.5) * 0.012 * Math.sin(s * 0.7 + 1.3);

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

/**
 * Wind velocity (px/s) and local whirlpool intensity (0..1) at (x, y).
 * Combines a gentle meandering breeze with inward-spiraling whirlpool eddies
 * and subtle deflection around the cursor.
 */
export function windAt(x: number, y: number, t: number, mx: number, my: number): [number, number, number] {
  const s = t * 0.00006;

  // gentle meandering ambient breeze matching the grid's current drift
  const drift = 0.42 + fbm(x * 0.0022 + s * 1.4, y * 0.0022 - s * 1.1) * 0.65;
  let vx = Math.cos(drift) * 26;
  let vy = Math.sin(drift) * 26;
  let swirl = 0;

  const active = whirlpools(t, false);
  for (let i = 0; i < active.length; i++) {
    const w = active[i];
    const dx = x - w.x, dy = y - w.y;
    const r2 = dx * dx + dy * dy;
    const maxR = w.radius * 1.85;
    if (r2 > maxR * maxR) continue;

    const r = Math.sqrt(r2) || 1;
    const u = r / w.radius;
    const profile = (u / (0.24 + u * u)) * Math.exp(-0.82 * u * u);
    const tang = 132 * w.intensity * profile;
    const pull = 30 * w.intensity * profile * Math.min(1, u * 4);

    // screen coords (+y down): (-dir * dy, dir * dx) spins in direction `dir`
    vx += (-w.dir * dy * tang - dx * pull) / r;
    vy += (w.dir * dx * tang - dy * pull) / r;
    swirl = Math.max(swirl, Math.min(1, w.intensity * profile * 1.25));
  }

  // subtle wind deflection around the cursor
  const cdx = x - mx, cdy = y - my;
  const cd2 = cdx * cdx + cdy * cdy;
  const cRad = CURSOR_RADIUS * 1.15;
  if (cd2 < cRad * cRad) {
    const cd = Math.sqrt(cd2) || 1;
    const cf = 1 - cd / cRad;
    const push = cf * cf * 85;
    vx += (cdx / cd) * push - (cdy / cd) * push * 0.35;
    vy += (cdy / cd) * push + (cdx / cd) * push * 0.35;
    swirl = Math.max(swirl, cf * 0.75);
  }

  return [vx, vy, swirl];
}
