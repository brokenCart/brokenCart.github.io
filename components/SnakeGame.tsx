"use client";

import { useEffect, useRef, useState } from "react";
import { Chiptune } from "@/lib/chiptune";
import { MAX_SHIFT, PAD, SPACING, cursorPush, gridStrength, warp } from "@/lib/grid";

type Cell = { q: number; r: number };
type Status = "ready" | "playing" | "paused" | "over";

const DIRS = {
  up: { q: 0, r: -1 },
  down: { q: 0, r: 1 },
  left: { q: -1, r: 0 },
  right: { q: 1, r: 0 },
} as const;
type Dir = keyof typeof DIRS;

const KEY_DIRS: Record<string, Dir> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
  W: "up", S: "down", A: "left", D: "right",
};

const opposite = (a: Dir, b: Dir) => DIRS[a].q + DIRS[b].q === 0 && DIRS[a].r + DIRS[b].r === 0;

/**
 * Snake, played on the site's curvilinear grid. The snake moves node to node,
 * and every node is drawn at its warped position, so it bends with the grid.
 */
export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const musicRef = useRef<Chiptune | null>(null);

  const toggleMusic = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    musicRef.current?.setMuted(next);
    try { localStorage.setItem("snake-muted", next ? "1" : "0"); } catch { /* no storage */ }
    e.currentTarget.blur(); // keep Space for the game, not this button
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const area = areaRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !area || !ctx) return;

    const root = document.documentElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- colours from CSS tokens, refreshed on theme change
    const colors = { snake: "#E4572E", head: "#C2410C", fruit: "#E11D74", frame: "#A4461F", eye: "#fff" };
    const readColors = () => {
      const css = getComputedStyle(root);
      colors.snake = css.getPropertyValue("--snake").trim() || colors.snake;
      colors.head = css.getPropertyValue("--snake-head").trim() || colors.head;
      colors.fruit = css.getPropertyValue("--fruit").trim() || colors.fruit;
      colors.frame = css.getPropertyValue("--accent").trim() || colors.frame;
      colors.eye = css.getPropertyValue("--bg").trim() || colors.eye;
    };
    readColors();
    const themeObserver = new MutationObserver(readColors);
    themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    // ---- music (created on the first start, since browsers need a key press or swipe first)
    try { mutedRef.current = localStorage.getItem("snake-muted") === "1"; } catch { /* no storage */ }
    setMuted(mutedRef.current);
    let music: Chiptune | null = null;
    const getMusic = () => {
      if (!music) {
        try { music = new Chiptune(mutedRef.current); } catch { return null; }
        musicRef.current = music;
      }
      return music;
    };

    // ---- best score
    let bestScore = 0;
    try { bestScore = Number(localStorage.getItem("snake-best")) || 0; } catch { /* no storage */ }
    setBest(bestScore);

    // ---- board: the grid nodes that fall inside the play area
    let qMin = 0, qMax = 0, rMin = 0, rMax = 0;
    const computeBounds = () => {
      const b = area.getBoundingClientRect();
      const vw = window.innerWidth, vh = window.innerHeight;
      // leave room for the border (half a cell outside the board) plus the most the grid can bend,
      // so the board never bends off screen
      const m = SPACING * 0.5 + MAX_SHIFT * gridStrength() + 4;
      // phones: use the full screen width, not just the page column; always run to the screen bottom
      const narrow = vw <= 860;
      const left = narrow ? 0 : b.left;
      const right = narrow ? vw : b.right;
      [qMin, qMax] = fitAxis(left + m, right - m);
      [rMin, rMax] = fitAxis(b.top + m, vh - m);
    };

    /**
     * The most grid lines that fit between lo and hi (in px), picked so the gap on
     * each side is as even as possible. Returns [first, last] node indices.
     */
    const fitAxis = (lo: number, hi: number): [number, number] => {
      for (let n = Math.max(1, Math.floor((hi - lo) / SPACING) + 1); n > 1; n--) {
        const span = (n - 1) * SPACING;
        const first = Math.round(((lo + hi) / 2 - span / 2) / SPACING);
        const firstPx = first * SPACING;
        if (firstPx >= lo - 0.5 && firstPx + span <= hi + 0.5) return [first + PAD, first + n - 1 + PAD];
        // the centred choice is just outside the range: try nudging one cell either way
        if (firstPx + SPACING >= lo && firstPx + SPACING + span <= hi) return [first + 1 + PAD, first + n + PAD];
        if (firstPx - SPACING >= lo && firstPx - SPACING + span <= hi) return [first - 1 + PAD, first + n - 2 + PAD];
      }
      const only = Math.round((lo + hi) / 2 / SPACING);
      return [only + PAD, only + PAD];
    };

    // follow the background exactly: warped grid, bulging away from the cursor
    let mx = -9999, my = -9999;
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const onLeave = () => { mx = -9999; my = -9999; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("blur", onLeave);
    root.addEventListener("pointerleave", onLeave);
    const pos = (q: number, r: number, t: number): [number, number] => {
      const [x, y] = warp((q - PAD) * SPACING, (r - PAD) * SPACING, t, still);
      const [ox, oy] = cursorPush(x, y, mx, my);
      return [x + ox, y + oy];
    };

    // ---- game state
    let snake: Cell[] = [];
    let dir: Dir = "right";
    const queue: Dir[] = [];
    let fruit: Cell = { q: 0, r: 0 };
    let state: Status = "ready";
    let points = 0;
    let lastStep = 0;

    // ---- particles
    type Particle = {
      x: number; y: number; vx: number; vy: number;
      life: number; max: number; size: number;
      color: string; heart: boolean; gravity: number;
    };
    const particles: Particle[] = [];
    let shakeUntil = 0;
    const burst = (
      x: number, y: number, color: string, count: number,
      opts: { speed?: number; size?: number; heart?: boolean; gravity?: number; life?: number } = {},
    ) => {
      const n = still ? Math.ceil(count / 3) : count;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (opts.speed ?? 160) * (0.35 + Math.random() * 0.65) * (still ? 0.4 : 1);
        const max = (opts.life ?? 700) * (0.6 + Math.random() * 0.4);
        particles.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: max, max, size: (opts.size ?? 3) * (0.6 + Math.random() * 0.8),
          color, heart: opts.heart ?? false, gravity: opts.gravity ?? 0,
        });
      }
      if (particles.length > 400) particles.splice(0, particles.length - 400);
    };

    const setState = (s: Status) => {
      state = s;
      setStatus(s);
      if (s === "playing") getMusic()?.play();
      else if (s === "paused") music?.pause();
      else music?.stop();
    };

    const placeFruit = () => {
      const free: Cell[] = [];
      for (let q = qMin; q <= qMax; q++)
        for (let r = rMin; r <= rMax; r++)
          if (!snake.some((c) => c.q === q && c.r === r)) free.push({ q, r });
      fruit = free[Math.floor(Math.random() * free.length)] ?? { q: qMin, r: rMin };
    };

    const reset = () => {
      computeBounds();
      const cq = Math.floor((qMin + qMax) / 2);
      const cr = Math.floor((rMin + rMax) / 2);
      snake = [{ q: cq, r: cr }, { q: cq - 1, r: cr }, { q: cq - 2, r: cr }];
      dir = "right";
      queue.length = 0;
      points = 0;
      setScore(0);
      placeFruit();
    };

    /** At the start of a game: keep the head where it is and line the body up behind it. */
    const face = (d: Dir) => {
      const h = snake[0];
      const v = DIRS[d];
      snake = [h, { q: h.q - v.q, r: h.r - v.r }, { q: h.q - 2 * v.q, r: h.r - 2 * v.r }];
      dir = d;
      queue.length = 0;
    };

    /** Start (or restart) a game heading in direction d. */
    const begin = (d: Dir) => {
      if (state === "over") reset();
      face(d);
      lastStep = performance.now() + 150; // a short beat before the first move
      setState("playing");
    };

    /** A direction input: starts, restarts or resumes the game, or steers while playing. */
    const steer = (d: Dir) => {
      if (state === "ready" || state === "over") { begin(d); return; }
      if (state === "paused") {
        queue.length = 0;
        if (d !== dir && !opposite(d, dir)) queue.push(d);
        lastStep = performance.now();
        setState("playing");
        return;
      }
      const last = queue.length ? queue[queue.length - 1] : dir;
      if (d !== last && !opposite(d, last) && queue.length < 3) queue.push(d);
    };

    /** Space or a tap: pause only. Resuming is done with a direction key or swipe. */
    const pause = () => {
      if (state === "playing") setState("paused");
    };

    const interval = () => Math.max(65, 140 - points * 3);

    const step = (t: number) => {
      if (queue.length) dir = queue.shift()!;
      const head = { q: snake[0].q + DIRS[dir].q, r: snake[0].r + DIRS[dir].r };
      const hitWall = head.q < qMin || head.q > qMax || head.r < rMin || head.r > rMax;
      const eating = head.q === fruit.q && head.r === fruit.r;
      const body = eating ? snake : snake.slice(0, -1);
      const hitSelf = body.some((c) => c.q === head.q && c.r === head.r);
      if (hitWall || hitSelf) {
        // death: every segment bursts, the head the most, plus a quick shake
        snake.forEach((c, i) => {
          const [x, y] = pos(c.q, c.r, t);
          burst(x, y, i === 0 ? colors.head : colors.snake, i === 0 ? 26 : 7, {
            speed: i === 0 ? 260 : 170, size: i === 0 ? 4 : 3.2, gravity: 260, life: 900,
          });
        });
        if (!still) shakeUntil = t + 280;
        setState("over");
        music?.die();
        if (points > bestScore) {
          bestScore = points;
          setBest(points);
          try { localStorage.setItem("snake-best", String(points)); } catch { /* no storage */ }
        }
        return;
      }
      snake = [head, ...body];
      if (eating) {
        // eat: the heart pops into little hearts and sparks
        const [fx, fy] = pos(fruit.q, fruit.r, t);
        burst(fx, fy, colors.fruit, 12, { speed: 200, size: 6.5, heart: true, gravity: -60, life: 950 });
        burst(fx, fy, colors.snake, 14, { speed: 260, size: 2.4, life: 550 });
        points += 1;
        setScore(points);
        music?.eat();
        music?.setIntensity(points);
        placeFruit();
      }
    };

    // ---- input
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (KEY_DIRS[e.key]) {
        e.preventDefault();
        steer(KEY_DIRS[e.key]);
      } else if (e.key === " ") {
        if (target && (target.tagName === "A" || target.tagName === "BUTTON")) return;
        e.preventDefault();
        pause();
      }
    };
    let sx = 0, sy = 0, st = 0, tracking = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return; // clicks do nothing; touch is for phones
      sx = e.clientX; sy = e.clientY; st = performance.now(); tracking = true;
    };
    const onUp = (e: PointerEvent) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      // strict tap: barely moved and quick, so a short swipe never counts as a pause
      if (dist < 10 && performance.now() - st < 300) { pause(); return; }
      if (dist < 24) return; // too small to be a swipe, too sloppy to be a tap
      steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    };
    window.addEventListener("keydown", onKey);
    area.addEventListener("pointerdown", onDown);
    area.addEventListener("pointerup", onUp);

    // ---- canvas
    let W = 0, H = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wasPlaying = state === "playing" || state === "paused";
      computeBounds();
      const outside = snake.some((c) => c.q < qMin || c.q > qMax || c.r < rMin || c.r > rMax);
      if (!wasPlaying || outside) { reset(); setState("ready"); }
    };
    window.addEventListener("resize", resize);
    resize();

    // ---- drawing
    const drawFrame = (t: number) => {
      // play-area border, traced along the warped grid half a cell outside the board
      ctx.save();
      ctx.strokeStyle = colors.frame;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      const q0 = qMin - 0.5, q1 = qMax + 0.5, r0 = rMin - 0.5, r1 = rMax + 0.5;
      const edge: [number, number][] = [];
      for (let q = q0; q <= q1; q += 0.5) edge.push([q, r0]);
      for (let r = r0; r <= r1; r += 0.5) edge.push([q1, r]);
      for (let q = q1; q >= q0; q -= 0.5) edge.push([q, r1]);
      for (let r = r1; r >= r0; r -= 0.5) edge.push([q0, r]);
      edge.forEach(([q, r], i) => {
        const [x, y] = pos(q, r, t);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    };

    const drawHeart = (x: number, y: number, size: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y + size * 0.35);
      ctx.bezierCurveTo(x - size, y - size * 0.35, x - size * 0.45, y - size, x, y - size * 0.45);
      ctx.bezierCurveTo(x + size * 0.45, y - size, x + size, y - size * 0.35, x, y + size * 0.35);
      ctx.closePath();
      ctx.fill();
    };

    let lastFrame = 0;
    const draw = (t: number) => {
      const dt = Math.min(0.05, lastFrame ? (t - lastFrame) / 1000 : 0);
      lastFrame = t;
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      if (t < shakeUntil) {
        const k = (shakeUntil - t) / 280;
        ctx.translate((Math.random() - 0.5) * 10 * k, (Math.random() - 0.5) * 10 * k);
      }
      drawFrame(t);

      // fruit: a glowing, gently pulsing heart
      const [fx, fy] = pos(fruit.q, fruit.r, t);
      const pulse = still ? 0 : Math.sin(t / 220) * 1.2;
      ctx.save();
      ctx.fillStyle = colors.fruit;
      ctx.shadowColor = colors.fruit;
      ctx.shadowBlur = 18;
      drawHeart(fx, fy + 2, 11 + pulse);
      ctx.restore();

      // snake body: a thick glowing line through its warped nodes (a faint ghost once dead)
      const pts = snake.map((c) => pos(c.q, c.r, t));
      const ghost = state === "over" ? 0.18 : 1;
      ctx.save();
      ctx.globalAlpha = ghost;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = colors.snake;
      ctx.shadowColor = colors.snake;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 12;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      if (pts.length === 1) ctx.lineTo(pts[0][0] + 0.01, pts[0][1]);
      ctx.stroke();
      ctx.restore();

      // head + eyes looking where it's going
      const [hx, hy] = pts[0];
      ctx.save();
      ctx.globalAlpha = ghost;
      ctx.fillStyle = colors.head;
      ctx.shadowColor = colors.snake;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(hx, hy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const d = DIRS[dir];
      const ex = d.q * 3, ey = d.r * 3, px = -d.r * 4, py = d.q * 4;
      ctx.fillStyle = colors.eye;
      ctx.globalAlpha = ghost;
      for (const sgn of [1, -1]) {
        ctx.beginPath();
        ctx.arc(hx + ex + px * sgn, hy + ey + py * sgn, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt * 1000;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        p.vx *= 1 - 2.2 * dt;
        p.vy = p.vy * (1 - 2.2 * dt) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const k = p.life / p.max;
        ctx.save();
        ctx.globalAlpha = Math.min(1, k * 1.4);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        if (p.heart) drawHeart(p.x, p.y, p.size * (0.6 + 0.4 * k));
        else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * k + 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore(); // shake
    };

    let raf = 0;
    const frame = (t: number) => {
      if (state === "playing" && t - lastStep >= interval()) {
        lastStep = t;
        step(t);
      }
      draw(t);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      music?.close();
      musicRef.current = null;
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", onLeave);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", resize);
      area.removeEventListener("pointerdown", onDown);
      area.removeEventListener("pointerup", onUp);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <main className="snake-page">
      <div className="snake-hud">
        <div>
          <h1>Snake</h1>
          <div className="snake-meta">
            <p className="meta" aria-live="polite">
              Score {score} · Best {best}
            </p>
            <button
              type="button"
              className="music-btn"
              onClick={toggleMusic}
              aria-pressed={!muted}
              aria-label={muted ? "Turn music on" : "Turn music off"}
            >
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                <circle cx="6.5" cy="18" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="16.5" cy="16" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                {muted && <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
              </svg>
              {muted ? "Music Off" : "Music On"}
            </button>
          </div>
        </div>
        <p className="snake-help">
          {status === "ready" && (
            <>
              <span className="on-keys"><Hint keys={<><Arrows /><span className="key-or">/</span><Wasd /></>} label="Start" /></span>
              <span className="on-touch">Swipe to Start</span>
            </>
          )}
          {status === "playing" && (
            <>
              <span className="on-keys"><Hint keys={<><Arrows /><span className="key-or">/</span><Wasd /></>} label="Steer" /><Hint keys={<kbd>Space</kbd>} label="Pause" /></span>
              <span className="on-touch">Swipe to Steer · Tap to Pause</span>
            </>
          )}
          {status === "paused" && (
            <>
              <span className="on-keys"><span className="hint-state">Paused</span><Hint keys={<><Arrows /><span className="key-or">/</span><Wasd /></>} label="Resume" /></span>
              <span className="on-touch">Paused · Swipe to Resume</span>
            </>
          )}
          {status === "over" && (
            <>
              <span className="on-keys"><span className="hint-state">Game Over</span><Hint keys={<><Arrows /><span className="key-or">/</span><Wasd /></>} label="Play Again" /></span>
              <span className="on-touch">Game Over · Swipe to Play Again</span>
            </>
          )}
        </p>
      </div>
      <div ref={areaRef} className="snake-area" role="application" aria-label="Snake game board" />
      <canvas ref={canvasRef} className="snake-canvas" aria-hidden="true" />
    </main>
  );
}

/** A key (or key cluster) followed by what it does, like the palette footer. */
function Hint({ keys, label }: { keys: React.ReactNode; label: string }) {
  return (
    <span className="hint">
      {keys}
      <span>{label}</span>
    </span>
  );
}

/** The arrow keys laid out as an inverted T, like on a keyboard. */
function Arrows() {
  return (
    <span className="key-t" aria-label="arrow keys">
      <kbd className="t-up">↑</kbd>
      <kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd>
    </span>
  );
}

/** W A S D laid out the same way. */
function Wasd() {
  return (
    <span className="key-t" aria-label="W A S D">
      <kbd className="t-up">W</kbd>
      <kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>
    </span>
  );
}
