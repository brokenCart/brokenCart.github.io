"use client";

import { useEffect, useRef } from "react";

/**
 * A faint curvilinear grid behind the page.
 * - The grid is warped by a few slow sine fields, so rows and columns bend
 *   into gentle curves that drift over time.
 * - Points near the cursor are pushed away and light up, with traces joining them.
 * - Clicking sends out a ripple; a slow band of "current" drifts across.
 * Colours come from CSS tokens (--accent, --grid-dot, --grid-line) and follow the theme.
 * With reduced motion the warp is static and ripples/current are off.
 */
export default function CircuitBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SPACING = 32;
    const RADIUS = 135;
    const WARP = 22; // how far (px) the grid bends
    const PAD = 2; // extra rows/cols beyond the edges so bent lines never show a gap

    type Pt = { gx: number; gy: number; x: number; y: number; e: number };
    let W = 0, H = 0, cols = 0, rows = 0;
    let pts: Pt[] = [];
    let mx = -9999, my = -9999;
    const pulses: { x: number; y: number; t: number }[] = [];

    let accent = "rgba(164,70,31,";
    let gridDot = "rgba(160,135,110,0.26)";
    let gridLine = "rgba(160,135,110,0.12)";
    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      const hex = css.getPropertyValue("--accent").trim() || "#A4461F";
      const n = parseInt(hex.replace("#", ""), 16);
      accent = `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},`;
      gridDot = css.getPropertyValue("--grid-dot").trim() || gridDot;
      gridLine = css.getPropertyValue("--grid-line").trim() || gridLine;
    };
    readColors();
    const themeObserver = new MutationObserver(readColors);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // Smooth warp: sum of a few low-frequency waves, slowly drifting with time.
    const warp = (gx: number, gy: number, t: number): [number, number] => {
      const s = reduce ? 0 : t * 0.00006;
      const dx =
        Math.sin(gy * 0.0042 + s * 1.3) * 0.6 +
        Math.sin((gx + gy) * 0.0023 - s) * 0.4;
      const dy =
        Math.sin(gx * 0.0037 - s * 1.1) * 0.6 +
        Math.cos((gx - gy) * 0.0021 + s * 0.8) * 0.4;
      return [gx + dx * WARP, gy + dy * WARP];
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
    const frame = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      for (let k = pulses.length - 1; k >= 0; k--) if (t - pulses[k].t > 1800) pulses.splice(k, 1);

      for (const p of pts) {
        const [bx, by] = warp(p.gx, p.gy, t);
        const dx = bx - mx, dy = by - my;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        let tx = bx, ty = by, e = 0;
        if (d < RADIUS) {
          const f = 1 - d / RADIUS;
          tx += (dx / d) * f * f * 9;
          ty += (dy / d) * f * f * 9;
          e = f;
        }
        if (!reduce) {
          const w = 0.5 + 0.5 * Math.sin(bx * 0.011 + by * 0.005 - t * 0.0008);
          e += Math.pow(w, 12) * 0.25;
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
