"use client";

import { useEffect, useRef } from "react";
import { PAD, SPACING, cursorPush, warp as warpAt, whirlpools, windAt } from "@/lib/grid";

/**
 * A faint curvilinear grid behind the page.
 * - The grid is warped by slow sine fields, noise, and drifting whirlpools, so
 *   rows and columns bend into gentle curves and swirling eddies over time.
 * - Points near the cursor are pushed away and light up, with traces joining them.
 * - Clicking sends out a ripple; a slow band of "current" and spiral whirlpool
 *   winds drift across, carrying tapered streamlines through the grid.
 * Colours come from CSS tokens (--accent, --grid-dot, --grid-line) and follow the theme.
 * With reduced motion the warp is static and ripples/current/winds are off.
 */
export default function CircuitBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    type Pt = { gx: number; gy: number; x: number; y: number; e: number };
    type Ribbon = {
      x: number;
      y: number;
      trail: { x: number; y: number }[];
      age: number;
      maxAge: number;
      speed: number;
      stepAcc: number;
      energy: number;
    };

    const TRAIL_STEP = 0.024; // seconds between trail knots (refresh-rate independent)
    const MAX_TRAIL = 18;

    let W = 0, H = 0, cols = 0, rows = 0;
    let pts: Pt[] = [];
    let ribbons: Ribbon[] = [];
    let mx = -9999, my = -9999;
    const pulses: { x: number; y: number; t: number }[] = [];

    let accent = "rgba(164,70,31,";
    let accentRgb: [number, number, number] = [164, 70, 31];
    let gridRgb: [number, number, number] = [160, 135, 110];
    let gridDot = "rgba(160,135,110,0.26)";
    let gridLine = "rgba(160,135,110,0.12)";
    let isDark = false;
    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      const hex = css.getPropertyValue("--accent").trim() || "#A4461F";
      const n = parseInt(hex.replace("#", ""), 16);
      accentRgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      accent = `rgba(${accentRgb[0]},${accentRgb[1]},${accentRgb[2]},`;
      gridDot = css.getPropertyValue("--grid-dot").trim() || gridDot;
      gridLine = css.getPropertyValue("--grid-line").trim() || gridLine;
      const m = gridDot.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
      if (m) gridRgb = [+m[1], +m[2], +m[3]];
      isDark = document.documentElement.dataset.mode === "dark";
    };
    readColors();
    const themeObserver = new MutationObserver(readColors);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const warp = (gx: number, gy: number, t: number) => warpAt(gx, gy, t, reduce);

    const spawnRibbon = (t: number, stagger = false): Ribbon => {
      const eddies = whirlpools(t, false);
      let x: number, y: number;
      if (eddies.length > 0 && Math.random() < 0.72) {
        const w = eddies[Math.floor(Math.random() * eddies.length)];
        const angle = Math.random() * Math.PI * 2;
        const r = w.radius * (0.48 + Math.random() * 0.95);
        x = w.x + Math.cos(angle) * r;
        y = w.y + Math.sin(angle) * r;
      } else {
        x = Math.random() * W;
        y = Math.random() * H;
      }
      const maxAge = 2.6 + Math.random() * 2.6;
      return {
        x,
        y,
        trail: [{ x, y }],
        age: stagger ? Math.random() * maxAge * 0.65 : 0,
        maxAge,
        speed: 0.82 + Math.random() * 0.42,
        stepAcc: 0,
        energy: 0,
      };
    };

    const stepRibbon = (r: Ribbon, dt: number, t: number) => {
      const [vx0, vy0, swirl] = windAt(r.x, r.y, t, mx, my);
      let vx = vx0;
      let vy = vy0;
      let boost = swirl;

      for (const pu of pulses) {
        const age = (t - pu.t) / 1000;
        const dx = r.x - pu.x, dy = r.y - pu.y;
        const d = Math.hypot(dx, dy) || 1;
        const ring = 1 - Math.abs(d - age * 440) / 56;
        if (ring > 0) {
          const gust = ring * (1 - age / 1.8);
          vx += (dx / d) * gust * 180;
          vy += (dy / d) * gust * 180;
          boost = Math.max(boost, gust * 0.9);
        }
      }

      r.x += vx * r.speed * dt;
      r.y += vy * r.speed * dt;
      r.age += dt;
      r.energy += (boost - r.energy) * Math.min(1, dt * 6);

      r.stepAcc += dt;
      if (r.stepAcc >= TRAIL_STEP) {
        r.stepAcc -= TRAIL_STEP;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > MAX_TRAIL) r.trail.shift();
      } else {
        const last = r.trail[r.trail.length - 1];
        last.x = r.x;
        last.y = r.y;
      }
    };

    const strokeChunk = (trail: { x: number; y: number }[], from: number, to: number, isEnd: boolean) => {
      ctx.beginPath();
      if (from === 1) {
        ctx.moveTo(trail[0].x, trail[0].y);
      } else {
        ctx.moveTo((trail[from - 1].x + trail[from].x) * 0.5, (trail[from - 1].y + trail[from].y) * 0.5);
      }
      for (let i = from; i < to; i++) {
        const cur = trail[i];
        const next = trail[i + 1];
        ctx.quadraticCurveTo(cur.x, cur.y, (cur.x + next.x) * 0.5, (cur.y + next.y) * 0.5);
      }
      if (isEnd) {
        const last = trail[trail.length - 1];
        ctx.lineTo(last.x, last.y);
      }
      ctx.stroke();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / SPACING) + 1 + PAD * 2;
      rows = Math.ceil(H / SPACING) + 1 + PAD * 2;
      pts = [];
      for (let r = 0; r < rows; r++) {
        for (let q = 0; q < cols; q++) {
          const gx = (q - PAD) * SPACING;
          const gy = (r - PAD) * SPACING;
          const [x, y] = warp(gx, gy, 0);
          pts.push({ gx, gy, x, y, e: 0 });
        }
      }

      if (!reduce) {
        const count = Math.min(68, Math.max(26, Math.round((W * H) / 21000)));
        const now = performance.now();
        ribbons = Array.from({ length: count }, () => spawnRibbon(now, true));
        // pre-warm so curved streamlines are already formed on the first painted frame
        for (let k = 0; k < 20; k++) {
          for (const r of ribbons) stepRibbon(r, 0.025, now);
        }
      } else {
        ribbons = [];
      }
    };

    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const onLeave = () => { mx = -9999; my = -9999; };
    const onDown = (e: PointerEvent) => {
      if (reduce) return;
      pulses.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (pulses.length > 6) pulses.shift();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("resize", resize);
    resize();

    let raf = 0;
    let lastT = 0;
    const frame = (t: number) => {
      const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016);
      lastT = t;

      ctx.clearRect(0, 0, W, H);
      for (let k = pulses.length - 1; k >= 0; k--) if (t - pulses[k].t > 1800) pulses.splice(k, 1);

      const eddies = whirlpools(t, reduce);

      for (const p of pts) {
        const [bx, by] = warp(p.gx, p.gy, t);
        const [ox, oy, f] = cursorPush(bx, by, mx, my);
        const tx = bx + ox, ty = by + oy;
        let e = f;
        if (!reduce) {
          const w = 0.5 + 0.5 * Math.sin(bx * 0.011 + by * 0.005 - t * 0.0008);
          e += Math.pow(w, 12) * 0.25;

          // spiral bands of electrical current induced by each whirlpool
          for (let i = 0; i < eddies.length; i++) {
            const ed = eddies[i];
            const dx = bx - ed.x, dy = by - ed.y;
            const maxR = ed.radius * 1.45;
            const d2 = dx * dx + dy * dy;
            if (d2 > maxR * maxR) continue;
            const r = Math.sqrt(d2) || 1;
            const u = r / ed.radius;
            const env = u * Math.exp(-1.05 * u * u) * 2.15;
            const theta = Math.atan2(dy, dx);
            const arm = 0.5 + 0.5 * Math.sin(2 * theta + ed.dir * (r * 0.025 - t * ed.spin) + ed.phase);
            e += Math.pow(arm, 5) * env * ed.intensity * 0.42;
          }

          for (const pu of pulses) {
            const age = (t - pu.t) / 1000;
            const ring = 1 - Math.abs(Math.hypot(bx - pu.x, by - pu.y) - age * 440) / 38;
            if (ring > 0) e += ring * 0.7 * (1 - age / 1.8);
          }
          p.x += (tx - p.x) * 0.12;
          p.y += (ty - p.y) * 0.12;
        } else {
          p.x = tx;
          p.y = ty;
        }
        p.e = Math.min(1, e);
      }

      // the curvilinear mesh: one path of every row and every column
      ctx.lineWidth = 1;
      ctx.strokeStyle = gridLine;
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let q = 0; q < cols; q++) {
          const p = pts[r * cols + q];
          if (q === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
      }
      for (let q = 0; q < cols; q++) {
        for (let r = 0; r < rows; r++) {
          const p = pts[r * cols + q];
          if (r === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
      }
      ctx.stroke();

      // lit traces between lit neighbours
      for (let r = 0; r < rows; r++) {
        for (let q = 0; q < cols; q++) {
          const p = pts[r * cols + q];
          if (p.e < 0.3) continue;
          const right = q + 1 < cols ? pts[r * cols + q + 1] : null;
          const down = r + 1 < rows ? pts[(r + 1) * cols + q] : null;
          for (const n of [right, down]) {
            if (!n || n.e < 0.3) continue;
            ctx.strokeStyle = accent + (Math.min(p.e, n.e) * 0.42).toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
          }
        }
      }

      // intersections
      ctx.fillStyle = gridDot;
      for (const p of pts) ctx.fillRect(p.x - 1, p.y - 1, 2, 2);

      // lit intersections
      for (const p of pts) {
        if (p.e < 0.05) continue;
        const s = 1.5 + p.e * 1.7;
        ctx.fillStyle = accent + (p.e * 0.68).toFixed(3) + ")";
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }

      // whirlpool wind ribbons spiraling through the electrical grid
      if (!reduce && ribbons.length > 0) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const baseAlpha = isDark ? 0.14 : 0.17;
        const peakAlpha = isDark ? 0.36 : 0.4;

        for (let i = 0; i < ribbons.length; i++) {
          const r = ribbons[i];
          stepRibbon(r, dt, t);

          // distance to nearest whirlpool eye (fade out and respawn once pulled into the calm eye)
          let minEye = Infinity;
          for (let j = 0; j < eddies.length; j++) {
            const d = Math.hypot(r.x - eddies[j].x, r.y - eddies[j].y);
            if (d < minEye) minEye = d;
          }

          if (
            r.age >= r.maxAge ||
            minEye < 16 ||
            r.x < -80 ||
            r.x > W + 80 ||
            r.y < -80 ||
            r.y > H + 80
          ) {
            ribbons[i] = spawnRibbon(t, false);
            continue;
          }

          const n = r.trail.length;
          if (n < 4) continue;

          const lifeFade = Math.sin(Math.PI * (r.age / r.maxAge));
          const eyeFade = Math.min(1, Math.max(0, (minEye - 16) / 30));
          const k = Math.min(1, r.energy);
          const alpha = lifeFade * eyeFade * (baseAlpha + (peakAlpha - baseAlpha) * k);
          if (alpha < 0.015) continue;

          const cr = Math.round(gridRgb[0] + (accentRgb[0] - gridRgb[0]) * k);
          const cg = Math.round(gridRgb[1] + (accentRgb[1] - gridRgb[1]) * k);
          const cb = Math.round(gridRgb[2] + (accentRgb[2] - gridRgb[2]) * k);
          const color = `rgba(${cr},${cg},${cb},`;

          const i1 = Math.max(2, Math.floor(n / 3));
          const i2 = Math.max(i1 + 1, Math.floor((n * 2) / 3));

          ctx.strokeStyle = color + (alpha * 0.28).toFixed(3) + ")";
          ctx.lineWidth = 0.85;
          strokeChunk(r.trail, 1, i1, false);

          ctx.strokeStyle = color + (alpha * 0.65).toFixed(3) + ")";
          ctx.lineWidth = 1.15;
          strokeChunk(r.trail, i1, i2, false);

          ctx.strokeStyle = color + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1.4;
          strokeChunk(r.trail, i2, n - 1, true);

          // faint electrical spark at the leading tip when energized inside a whirlpool
          if (k > 0.35) {
            const spark = (k - 0.35) / 0.65;
            ctx.fillStyle = accent + (alpha * (0.7 + spark * 0.6)).toFixed(3) + ")";
            ctx.beginPath();
            ctx.arc(r.x, r.y, 1.1 + spark * 0.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} id="circuit-bg" aria-hidden="true" />;
}
