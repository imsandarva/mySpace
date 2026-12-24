import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const TAU = Math.PI * 2;
const N = 8000;
const INK = "#111111"; // same as .home-greeting
const FONT = "'Fredoka','Arial Rounded MT Bold',system-ui,sans-serif";
const FONT_URL = "https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=swap";
const TITLES = [["Ayyy yoooo!"], ["Welcome here"]];
const SETTLE_MS = 280; // layout only — greeting stays empty until the dots land

let played = false; // plays once per page load, not on every route change

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const newCanvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

function sprite(color) {
  const c = newCanvas(32, 32);
  const g = c.getContext("2d");
  g.fillStyle = color;
  g.beginPath();
  g.arc(16, 16, 15, 0, TAU);
  g.fill();
  return c;
}

// Paint text offscreen and turn its pixels into N points, relative to screen centre.
function sample(W, H, depth, paint) {
  const g = newCanvas(W, H).getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#000";
  paint(g);
  const data = g.getImageData(0, 0, W, H).data;
  let area = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 110) area++;
  const step = Math.max(0.7, Math.sqrt(area / (0.866 * N)));
  const pts = [];
  for (let y = 0, row = 0; y < H; y += step * 0.866, row++)
    for (let x = ((row % 2) * step) / 2; x < W; x += step)
      if (data[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 110) pts.push([x, y]);
  if (!pts.length) return null;
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const [x, y] = pts[i % pts.length];
    pos.set([x - W / 2, y - H / 2, (Math.random() - 0.5) * depth], i * 3);
  }
  return { pos, radius: step * 0.52 };
}

function headingBox(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect();
}

function wrapLines(g, text, maxW) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && g.measureText(next).width > maxW) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [text];
}

function paintLines(g, rows, x, top, lineH, up) {
  rows.forEach((row, i) => g.fillText(row, x, top + i * lineH + up));
}

// Intermediate phrases sit on the real greeting, left-aligned to the same box.
function titlePoints(lines, W, H, box) {
  const maxW = Math.max(box.width, Math.min(W - box.left - 16, box.width * 1.85));
  return sample(W, H, 10, (g) => {
    const rows = lines;
    let size = Math.round(Math.max(28, box.height * 0.9));
    for (; size > 16; size -= 1) {
      g.font = `700 ${size}px ${FONT}`;
      if (Math.max(...rows.map((r) => g.measureText(r).width)) <= maxW) break;
    }
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    const m = g.measureText(rows[0]);
    const up = m.fontBoundingBoxAscent || size * 0.8;
    const down = m.fontBoundingBoxDescent || size * 0.2;
    const lineH = size * 1.12;
    const block = up + down + (rows.length - 1) * lineH;
    paintLines(g, rows, box.left, box.top + (box.height - block) / 2, lineH, up);
  });
}

// Points that exactly trace the real heading, including a wrapped line on small screens.
function headingPoints(el, W, H) {
  const box = headingBox(el);
  const css = getComputedStyle(el);
  if (!box.width || box.bottom < 0 || box.top > H) return null;
  const points = sample(W, H, 0, (g) => {
    g.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    if (css.letterSpacing !== "normal") g.letterSpacing = css.letterSpacing;
    let text = el.textContent.trim();
    if (css.textTransform === "lowercase") text = text.toLowerCase();
    if (css.textTransform === "uppercase") text = text.toUpperCase();
    const lineH = parseFloat(css.lineHeight) || parseFloat(css.fontSize) * 1.2;
    const rows = wrapLines(g, text, box.width);
    const m = g.measureText(rows[0] || text);
    const up = m.fontBoundingBoxAscent;
    const down = m.fontBoundingBoxDescent;
    const block = up + down + (rows.length - 1) * lineH;
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    paintLines(g, rows, box.left, box.top + (box.height - block) / 2, lineH, up);
  });
  return points && { ...points, color: css.color };
}

function hideHeading(landOn) {
  const el = landOn && document.querySelector(landOn);
  if (el) el.style.visibility = "hidden";
  return el;
}

function runIntro(overlay, canvas, titles, landOn, onDone) {
  const ctx = canvas.getContext("2d");
  const arr = (n = N) => new Float32Array(n);
  const cur = arr(N * 3), from = arr(N * 3), screen = arr(N * 2);
  const delay = arr(), ox = arr(), oy = arr(), vx = arr(), vy = arr();
  const ptr = { x: -9999, y: -9999, down: false, moved: false };
  let W, H, to, titleSet = [], ink = sprite(INK), heading, raf, last, destroyed = false;
  let move = { t: 1, dur: 1, spread: 0, kind: "none" };
  let radius = 2, fromRadius = 2, toRadius = 2;
  let time = 0, spinX = 0, spinY = 0, tiltX = 0, tiltY = 0, current = 0;
  const overflow = document.body.style.overflow;

  function measure() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function startMove(target, targetRadius, dur, kind, spread = 0.2) {
    from.set(cur);
    to = target;
    fromRadius = radius;
    toRadius = targetRadius;
    move = { t: 0, dur, spread, kind };
    for (let k = 0; k < N; k++) delay[k] = Math.random() * spread;
  }

  const showTitle = (i, dur, kind) => {
    current = i;
    if (heading) heading.style.visibility = "hidden";
    startMove(titleSet[i].pos, titleSet[i].radius, dur, kind, kind === "intro" ? 0.45 : 0.2);
  };

  function land() {
    const el = landOn && document.querySelector(landOn);
    const points = el && headingPoints(el, W, H);
    if (points) {
      heading = el;
      heading.style.visibility = "hidden";
      startMove(points.pos, points.radius, 1.5, "land", 0.3);
    } else {
      startMove(cur.map((v) => v * 3), radius, 1.2, "burst");
    }
  }

  const steps = [];

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    while (steps.length && time >= steps[0][0]) {
      steps.shift()[1]();
      if (destroyed) return;
    }

    const { kind, spread } = move;
    if (move.t < 1) move.t = Math.min(1, move.t + dt / move.dur);
    const whole = ease(move.t);
    radius = fromRadius + (toRadius - fromRadius) * whole;
    const flat = kind === "land" ? 1 - whole : 1;

    if (!ptr.down) {
      spinX *= Math.pow(0.1, dt);
      spinY *= Math.pow(0.1, dt);
    }
    const hover = ptr.x > -999 && !(ptr.down && ptr.moved) && kind !== "land";
    tiltX += ((hover ? (ptr.x / W - 0.5) * 0.4 : 0) - tiltX) * Math.min(1, dt * 4);
    tiltY += ((hover ? (ptr.y / H - 0.5) * 0.25 : 0) - tiltY) * Math.min(1, dt * 4);
    const yaw = (spinX + tiltX + Math.sin(time * 0.6) * 0.07) * flat;
    const pitch = (spinY + tiltY + Math.sin(time * 0.45) * 0.03) * flat;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);

    ctx.clearRect(0, 0, W, H);
    for (let k = 0; k < N; k++) {
      const j = k * 3;
      const t = to ? clamp(move.t * (1 + spread) - delay[k]) : 1;
      if (to) {
        const e = kind === "intro" ? 1 - (1 - t) ** 3 : ease(t);
        let x = from[j] + (to[j] - from[j]) * e;
        let y = from[j + 1] + (to[j + 1] - from[j + 1]) * e;
        if (kind === "intro") {
          const a = (1 - t) ** 2 * 2.6;
          [x, y] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
        }
        cur[j] = x;
        cur[j + 1] = y;
        cur[j + 2] = from[j + 2] + (to[j + 2] - from[j + 2]) * e;
      }
      const X = cy * cur[j] + sy * cur[j + 2];
      const z = -sy * cur[j] + cy * cur[j + 2];
      const Y = cp * cur[j + 1] - sp * z;
      const Z = sp * cur[j + 1] + cp * z;
      const persp = 1400 / Math.max(500, 1400 - Z);
      const x = W / 2 + X * persp;
      const y = H / 2 + Y * persp;
      screen[k * 2] = x;
      screen[k * 2 + 1] = y;

      if (hover) {
        const dx = x - ptr.x, dy = y - ptr.y, d = Math.hypot(dx, dy);
        if (d < 130 && d > 0.1) {
          const force = (1 - d / 130) ** 2 * 5500 * dt;
          vx[k] += (dx / d) * force;
          vy[k] += (dy / d) * force;
        }
      }
      vx[k] += (-ox[k] * 42 - vx[k] * 6) * dt;
      vy[k] += (-oy[k] * 42 - vy[k] * 6) * dt;
      ox[k] += vx[k] * dt;
      oy[k] += vy[k] * dt;

      const pulse = kind === "land" || kind === "none" ? 0 : Math.sin(Math.PI * t) * 0.9;
      const r = Math.max(0.6, radius * (1 + pulse) * (1 + (persp - 1) * flat));
      const fade = kind === "none" ? clamp(time * 3) : kind === "intro" ? clamp(0.4 + t * 2) : kind === "burst" ? 1 - whole : 1;
      const dx = x + ox[k] * flat - r;
      const dy = y + oy[k] * flat - r;
      ctx.globalAlpha = fade * clamp(0.82 + Z / 300 + 0.14 * Math.sin(time * 2 + k));
      ctx.drawImage(ink, dx, dy, r * 2, r * 2);
    }
    raf = requestAnimationFrame(frame);
  }

  canvas.onpointerdown = (e) => {
    Object.assign(ptr, { x: e.clientX, y: e.clientY, down: true, moved: false, sx: e.clientX, sy: e.clientY });
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (ptr.down && Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 6) ptr.moved = true;
    if (ptr.down && ptr.moved) {
      spinX += (e.clientX - ptr.x) * 0.006;
      spinY = clamp(spinY - (e.clientY - ptr.y) * 0.006, -1.2, 1.2);
    }
    ptr.x = e.clientX;
    ptr.y = e.clientY;
  };
  canvas.onpointerup = (e) => {
    if (!ptr.moved) {
      for (let k = 0; k < N; k++) {
        const dx = screen[k * 2] - ptr.x, dy = screen[k * 2 + 1] - ptr.y;
        const d = Math.hypot(dx, dy) + 0.01;
        if (d < 480) {
          const force = (1 - d / 480) ** 2 * 1700;
          vx[k] += (dx / d) * force;
          vy[k] += (dy / d) * force;
        }
      }
    }
    ptr.down = false;
    if (e.pointerType === "touch") ptr.x = ptr.y = -9999;
  };

  const onKey = (e) => e.key === "Escape" && finish();
  const onResize = () => {
    if (move.kind === "land" || move.kind === "burst") return finish();
    measure();
    const el = landOn && document.querySelector(landOn);
    if (!el || !titleSet.length) return;
    const box = headingBox(el);
    titleSet = titles.map((l) => titlePoints(l, W, H, box));
    if (to && move.kind !== "none") showTitle(current, 0.6, "morph");
  };
  window.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);

  function destroy() {
    destroyed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
    document.body.style.overflow = overflow;
    if (heading) heading.style.visibility = "";
  }
  function finish() {
    played = true;
    destroy();
    onDone();
  }

  heading = hideHeading(landOn);
  if (heading) ink = sprite(getComputedStyle(heading).color || INK);
  measure();
  for (let k = 0; k < N; k++)
    cur.set([(Math.random() - 0.5) * W * 1.2, (Math.random() - 0.5) * H * 1.2, (Math.random() - 0.5) * 500], k * 3);
  radius = 1.4;

  if (!document.querySelector(`link[href="${FONT_URL}"]`))
    document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: FONT_URL }));

  const fontReady = new Promise((resolve) => {
    const started = Date.now();
    const check = () =>
      document.fonts.load("700 100px Fredoka").then((f) => {
        if (f.length || Date.now() - started > 1800) resolve();
        else setTimeout(check, 60);
      }, resolve);
    check();
  });

  (async () => {
    await Promise.all([fontReady, document.fonts.ready.catch(() => {})]);
    const t0 = Date.now();
    while (!destroyed && Date.now() - t0 < 2500) {
      const el = landOn && document.querySelector(landOn);
      if (el && headingBox(el).width) break;
      await wait(40);
    }
    await wait(SETTLE_MS);
    if (destroyed) return;

    heading = hideHeading(landOn) || heading;
    window.scrollTo(0, 0);
    document.body.style.overflow = "hidden";
    overlay.style.pointerEvents = "auto";
    measure();
    const box = heading ? headingBox(heading) : { left: W * 0.12, top: H * 0.28, width: W * 0.7, height: 60 };
    titleSet = titles.map((l) => titlePoints(l, W, H, box)).filter(Boolean);
    if (!titleSet.length) return finish();

    steps.push(
      [0.4, () => showTitle(0, 2.0, "intro")],
      [3.5, () => showTitle(1, 1.15, "morph")],
      [5.7, land],
      [7.25, () => {
        if (heading) heading.style.visibility = "";
        overlay.style.opacity = 0;
      }],
      [7.7, finish]
    );
    last = performance.now();
    raf = requestAnimationFrame(frame);
  })();

  return { destroy, finish };
}

export default function SandarvaIntro({ titles = TITLES, landOn = "#home-greeting" }) {
  const [done, setDone] = useState(
    () => played || window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const overlayRef = useRef(null);
  const canvasRef = useRef(null);
  const introRef = useRef(null);

  useLayoutEffect(() => {
    if (done) return;
    hideHeading(landOn);
  }, [done, landOn]);

  useEffect(() => {
    if (done) return;
    const intro = runIntro(overlayRef.current, canvasRef.current, titles, landOn, () => setDone(true));
    introRef.current = intro;
    return () => intro.destroy();
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  if (done) return null;

  return createPortal(
    <div
      ref={overlayRef}
      style={{ position: "fixed", inset: 0, zIndex: 9999, backgroundColor: "transparent", pointerEvents: "none", transition: "opacity .45s ease" }}
    >
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block", touchAction: "none" }} />
      <button
        type="button"
        onClick={() => introRef.current?.finish()}
        style={{ position: "absolute", right: 24, bottom: 24, border: 0, background: "none", color: "#888", fontSize: 14, textDecoration: "underline", cursor: "pointer", pointerEvents: "auto" }}
      >
        skip
      </button>
    </div>,
    document.body
  );
}
