<!-- src/components/AsciiWaves.vue -->
<!-- Decorative full-screen background. Put page content in a `relative z-10` wrapper. -->
<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import { useTheme } from "../utils/useTheme";

const props = defineProps({
  fontSize: { type: Number, default: 10 }, // px; smaller = finer detail, more work
  speed: { type: Number, default: 1 },
  // Which waves to show, by signal name; empty shows all. They share the height evenly.
  waves: { type: Array, default: () => [] },
});

// Light to dense
const RAMP = ".:-=+*#%@";
const FRAME_MS = 1000 / 30;

// Colors per theme (mostly from tailwind.config.js). `ramp` swaps the characters.
const INKS = {
  tone: { dark: "#4cc9f0", light: "#4cc9f0" },
  clip: { dark: "#7900ff", light: "#7900ff" },
  saw: { dark: "#4361EE", light: "#4361EE" },
  spectrum: { dark: "#45F414", light: "#45F414" },
  heartbeat: { dark: "#E80F58", light: "#E80F58" },
  // Not a theme color, so this one stands apart
  dots: { dark: "#FF8A3D", light: "#F26A00", ramp: "..::ooO0@" },
};
const INK_NAMES = Object.keys(INKS);

// Every wave follows this one slow curve, each a little behind the wave above.
// They bend together like ribbons, so they stay apart without being straight rows.
const FLOW = {
  sway: 0.1, // curve height (0-1 of screen)
  bend: 0.9, // curve length (1 = screen width)
  drift: 0.022, // cycles/sec
  lag: 0.7, // radians between neighbors; higher = looser, more overlap
};

// Listed top to bottom, each drawn like a different audio meter.
//   signal: key of SIGNALS      length: px per cycle     speed: px/sec, negative = leftward
//   style: "line" (oscilloscope), "clip" (mirrored bars),
//          "bars" (spectrum), "dots" (stereometer cloud)
//   amp: signal height (0-1)    level: brightness (0-1)
//   steady: keep the same loudness instead of swelling and fading
const TRACES = [
  {
    signal: "tone",
    style: "line",
    length: 67,
    speed: 26,
    amp: 0.09,
    level: 0.85,
  },
  { signal: "dots", style: "dots", speed: 34, amp: 0.085, level: 0.95 },
  {
    signal: "clip",
    style: "clip",
    length: 210,
    speed: -30,
    amp: 0.065,
    level: 0.85,
  },
  {
    signal: "heartbeat",
    style: "line",
    length: 230,
    speed: -60,
    amp: 0.1,
    level: 1,
    steady: true,
  },
  {
    signal: "spectrum",
    style: "bars",
    length: 18,
    speed: 20,
    amp: 0.12,
    level: 0.9,
  },
  {
    signal: "saw",
    style: "line",
    length: 46,
    speed: -44,
    amp: 0.08,
    level: 0.85,
  },
];

const TAU = Math.PI * 2;
const fract = (n) => n - Math.floor(n);
const random = (n) => fract(Math.sin(n * 127.1) * 43758.5453); // stable per integer

// P, Q, R, S and T bumps of a heartbeat: [angle in degrees, height, width].
// Angles follow the ECGSYN model; heights and widths are tuned by eye.
const HEARTBEAT = [
  [-70, 0.17, 12],
  [-15, -0.2, 6],
  [0, 1, 7],
  [15, -0.42, 6],
  [100, 0.3, 19],
];

// Each takes a position in cycles (and the time) and returns roughly -1 to 1
const SIGNALS = {
  tone: (u) => Math.sin(u * TAU),
  // Drum-loop clip: loud hits that decay, a softer off-beat, uneven bars
  clip: (u) => {
    const beat = fract(u);
    const hit = Math.exp(-beat * 5);
    const offbeat = beat > 0.5 ? 0.55 * Math.exp(-(beat - 0.5) * 9) : 0;
    return Math.max(hit, offbeat) * (0.5 + 0.5 * random(Math.floor(u * 25)));
  },
  heartbeat: (u) => {
    const angle = fract(u) * 360 - 120;
    let v = 0;
    for (const [center, height, width] of HEARTBEAT) {
      v += height * Math.exp(-((angle - center) ** 2) / (2 * width * width));
    }
    return v;
  },
  // One value per bar: rolling hills, with every bar bouncing at its own rate
  spectrum: (u, t) => {
    const bar = Math.floor(u);
    const hills =
      0.6 + 0.4 * Math.sin(bar * 0.42) * Math.sin(bar * 0.13 + t * 0.6);
    const bounce = Math.sin(
      t * (1.5 + 2.5 * random(bar)) + random(bar + 7) * TAU,
    );
    return hills * (0.65 + 0.35 * bounce);
  },
  saw: (u) => fract(u) * 2 - 1,
};

// Clicks cycle through these. Each gets the sample and the local amount (0-1).
const EFFECTS = [
  // Wavefolder: boost, then reflect whatever passes the limit back inward
  (v, amount) => {
    const driven = v * (1 + 2 * amount);
    return Math.abs(fract((driven + 1) / 4) * 4 - 2) * -1 + 1;
  },
  // Bitcrusher: few amplitude levels (the sample-and-hold half is in plotTrace)
  (v, amount) => {
    if (amount < 0.08) return v;
    const levels = 2 + Math.round((1 - amount) * 6);
    return Math.round(v * levels) / levels;
  },
  // Hard clipper: boost, then chop the peaks flat
  (v, amount) => Math.max(-1, Math.min(1, v * (1 + 3 * amount))),
];
const CRUSH = 1;

// How a click spreads
const RIPPLE = {
  intensity: 0.8, // 0 = no effect, 1 = heavy distortion
  speed: 520, // px/sec
  attack: 0.18, // sec to ease in once the front arrives
  decay: 1.1, // sec for the distortion to fade at one spot
  reach: 420, // px; higher = travels further before dying out
  life: 5, // sec before it is dropped
};
const MAX_RIPPLES = 6;

const canvasRef = ref(null);
const { theme } = useTheme();

let ctx = null;
let atlas = null; // every glyph pre-drawn in every color, so a frame is just image copies
let cols = 0;
let rows = 0;
let cellW = 0; // device pixels
let cellH = 0;
let strength; // per cell: 0-1 brightness
let owner; // per cell: which ink is on top
let edgeFade; // per row: dims the waves behind the navbar and footer
let time = 0; // seconds
let lastFrame = 0;
let rafId = null;
let motionQuery = null;
let ripples = [];
let clickCount = 0;
let pressed = null;
let unmounted = false;

function buildAtlas() {
  const dpr = window.devicePixelRatio || 1;
  atlas = document.createElement("canvas");
  atlas.width = cellW * RAMP.length;
  atlas.height = cellH * INK_NAMES.length;
  const a = atlas.getContext("2d");
  a.font = `500 ${props.fontSize * dpr}px "IBM Plex Mono", monospace`;
  a.textAlign = "center";
  a.textBaseline = "middle";
  INK_NAMES.forEach((name, row) => {
    const ink = INKS[name];
    const ramp = ink.ramp ?? RAMP;
    a.fillStyle = ink[theme.value] ?? ink.dark;
    for (let i = 0; i < ramp.length; i++) {
      a.globalAlpha = 0.3 + 0.6 * (i / (ramp.length - 1));
      a.fillText(ramp[i], (i + 0.5) * cellW, (row + 0.5) * cellH);
    }
  });
}

function resize() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
  cellW = Math.max(1, Math.round(props.fontSize * 0.6 * dpr));
  cellH = Math.max(1, Math.round(props.fontSize * 1.1 * dpr));
  cols = Math.ceil(canvas.width / cellW);
  rows = Math.ceil(canvas.height / cellH);
  strength = new Float32Array(cols * rows);
  owner = new Uint8Array(cols * rows);
  const rowPx = canvas.clientHeight / rows;
  edgeFade = Float32Array.from({ length: rows }, (_, r) => {
    const nearest = Math.min((r + 0.5) * rowPx, (rows - r - 0.5) * rowPx);
    return Math.min(1, Math.max(0.1, (nearest - 40) / 90));
  });
  buildAtlas();
  draw();
}

// Distortion a ripple causes at a point: nothing until the front arrives, then
// it eases in, rings out over time and weakens with distance
function rippleAt(ripple, x, y) {
  const distance = Math.hypot(x - ripple.x, y - ripple.y);
  const since = time - ripple.start - distance / RIPPLE.speed;
  if (since <= 0) return 0;
  return (
    RIPPLE.intensity *
    Math.min(1, since / RIPPLE.attack) *
    Math.exp(-since / RIPPLE.decay - distance / RIPPLE.reach)
  );
}

function plot(c, r, s, ink) {
  if (r < 0 || r >= rows || c < 0 || c >= cols) return;
  const i = r * cols + c;
  const faded = s * edgeFade[r];
  if (faded > strength[i]) {
    strength[i] = faded;
    owner[i] = ink;
  }
}

// Everything the ripples do at one point on a trace
function distortionAt(x, y) {
  const active = [];
  let hold = 1;
  let total = 0;
  for (const ripple of ripples) {
    const amount = rippleAt(ripple, x, y);
    if (amount < 0.01) continue;
    total += amount;
    active.push([ripple.effect, amount]);
    // Sample-and-hold: reuse one reading for several columns
    if (ripple.effect === CRUSH) {
      hold = Math.max(hold, 2 ** Math.round(amount * 4));
    }
  }
  const apply = (v) =>
    active.reduce((out, [effect, amount]) => EFFECTS[effect](out, amount), v);
  return { apply, hold, total: Math.min(1, total) };
}

function plotTrace(trace, index, traces) {
  const canvas = canvasRef.value;
  const colPx = (cellW / canvas.width) * canvas.clientWidth;
  const rowPx = (cellH / canvas.height) * canvas.clientHeight;
  const bendPx = FLOW.bend * Math.max(canvas.clientWidth, 800);
  const travel = time * FLOW.drift * TAU;
  const lane = 0.14 + 0.76 * ((index + 0.5) / traces.length);

  // Row of the slow curve the signal rides on
  const curve = (x) => {
    const angle = (x / bendPx) * TAU - travel - index * FLOW.lag;
    const bend = Math.sin(angle) + 0.3 * Math.sin(angle * 2.3 + travel * 3);
    return (lane + bend * FLOW.sway) * rows;
  };
  // Phrases: the signal swells up, then settles to a near-flat line
  const loudness = (x) => {
    if (trace.steady) return 1;
    const swell =
      0.5 + 0.5 * Math.sin((x / bendPx) * 9 - travel * 5 + index * 2.4);
    return 0.15 + 0.85 * swell * swell;
  };

  const shape = { curve, loudness, colPx, rowPx, height: trace.amp * rows };
  if (trace.style === "dots") plotDots(trace, shape);
  else plotColumns(trace, shape);
}

// A cloud of dots streaming along the curve: tight when quiet, wide when loud
function plotDots(trace, { curve, loudness, colPx, rowPx, height }) {
  const ink = INK_NAMES.indexOf(trace.signal);
  const count = cols * 3;
  const width = cols * colPx;
  for (let i = 0; i < count; i++) {
    const pace = 0.5 + random(i + 0.1);
    const x =
      fract(random(i + 0.2) + (time * trace.speed * pace) / width) * width;
    // Two random numbers added together bunch the dots toward the curve
    const spread = random(i + 0.3) + random(i + 0.4) - 1;
    const wobble = 0.15 * Math.sin(time * (1 + 2 * random(i + 0.5)) + i);
    const center = curve(x);
    const { apply, total } = distortionAt(x, center * rowPx);
    const v = apply(spread + wobble) * (1 + 0.6 * total);
    const twinkle = 0.55 + 0.45 * Math.sin(time * 2 * pace + i * 1.7);
    const s =
      trace.level * (1 - 0.55 * Math.abs(spread)) * (0.35 + 0.65 * twinkle);
    plot(
      Math.floor(x / colPx),
      Math.round(center - v * loudness(x) * height),
      Math.min(1, s * (1 + 0.4 * total)),
      ink,
    );
  }
}

const SUBSAMPLES = 5; // per column, so narrow spikes are never skipped

function plotColumns(trace, { curve, loudness, colPx, rowPx, height }) {
  const signal = SIGNALS[trace.signal];
  const lineInk = INK_NAMES.indexOf(trace.signal);
  const cycles = (column) =>
    (column * colPx - time * trace.speed) / trace.length;

  let previous = null;
  for (let c = 0; c < cols; c++) {
    const x = c * colPx;
    const center = curve(x);
    const middle = Math.round(center);
    const { apply, hold, total } = distortionAt(x, center * rowPx);
    const scale = loudness(x) * height;
    const level = Math.min(1, trace.level * (1 + 0.4 * total));

    if (trace.style === "bars") {
      const u = cycles(c + 0.5);
      if (fract(u) > 0.67) continue; // gap between bars
      const reach = Math.round(Math.abs(apply(signal(u, time))) * scale);
      for (let d = 0; d <= reach; d++) {
        plot(c, middle - d, level * (0.3 + 0.7 * (d / (reach || 1))), lineInk);
      }
      continue;
    }

    let top = Infinity;
    let bottom = -Infinity;
    for (let k = 0; k < SUBSAMPLES; k++) {
      const column =
        hold > 1 ? Math.floor(c / hold) * hold : c + k / SUBSAMPLES;
      let v = apply(signal(cycles(column), time));
      if (trace.style === "clip") v = Math.abs(v);
      const row = center - v * scale;
      top = Math.min(top, row);
      bottom = Math.max(bottom, row);
      // Join to the previous sample so steep jumps draw as a vertical line
      if (previous !== null && trace.style === "line") {
        top = Math.min(top, previous);
        bottom = Math.max(bottom, previous);
      }
      previous = row;
    }
    top = Math.round(top);
    bottom = Math.round(bottom);

    if (trace.style === "clip") {
      const reach = middle - top;
      for (let d = 0; d <= reach; d++) {
        const s = level * (1 - 0.6 * (d / (reach + 1)));
        plot(c, middle - d, s, lineInk);
        plot(c, middle + d, s, lineInk);
      }
      continue;
    }

    // Like a scope beam: the faster it moves, the dimmer the line
    const line = level * (0.7 + 0.3 / (bottom - top + 1));
    for (let r = top; r <= bottom; r++) plot(c, r, line, lineInk);
    // Faint fill back to the curve
    const fill = 0.14 * level;
    for (let r = bottom + 1; r <= middle; r++) plot(c, r, fill, lineInk);
    for (let r = middle; r < top; r++) plot(c, r, fill, lineInk);
  }
}

function draw() {
  if (!ctx || !cols) return;
  strength.fill(0);
  TRACES.filter(
    (trace) => !props.waves.length || props.waves.includes(trace.signal),
  ).forEach(plotTrace);

  ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const s = strength[i];
      if (s === 0) continue;
      const glyph = Math.min(RAMP.length - 1, Math.floor(s * RAMP.length));
      ctx.drawImage(
        atlas,
        glyph * cellW,
        owner[i] * cellH,
        cellW,
        cellH,
        c * cellW,
        r * cellH,
        cellW,
        cellH,
      );
    }
  }
}

function tick(now) {
  rafId = requestAnimationFrame(tick);
  const elapsed = now - lastFrame;
  if (elapsed < FRAME_MS - 2) return;
  lastFrame = now;
  // Capped so the waves don't jump after the tab was in the background
  time += (Math.min(elapsed, 100) / 1000) * props.speed;
  ripples = ripples.filter((r) => time - r.start < RIPPLE.life);
  draw();
}

// Listens on the window because the canvas sits behind the page content.
// Drags, scrolls, and presses on links or buttons are ignored.
function onPointerDown(e) {
  pressed =
    e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
}

function onPointerUp(e) {
  if (!pressed || !e.isPrimary || motionQuery.matches) return;
  const moved = Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y);
  pressed = null;
  if (moved > 10 || e.target.closest?.("a, button, input, textarea")) return;
  ripples.push({
    x: e.clientX,
    y: e.clientY,
    start: time,
    effect: clickCount++ % EFFECTS.length,
  });
  if (ripples.length > MAX_RIPPLES) ripples.shift();
}

// Visitors who ask for reduced motion get a still frame
function updateMotion() {
  cancelAnimationFrame(rafId);
  if (!motionQuery.matches) rafId = requestAnimationFrame(tick);
}

onMounted(() => {
  ctx = canvasRef.value.getContext("2d");
  resize();
  window.addEventListener("resize", resize);
  motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  motionQuery.addEventListener("change", updateMotion);
  updateMotion();
  window.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointerup", onPointerUp);

  // Redraw the glyphs once the webfont is ready
  document.fonts
    .load(`500 ${props.fontSize}px "IBM Plex Mono"`)
    .then(() => !unmounted && resize())
    .catch(() => {});
});

watch([theme, () => props.fontSize], resize);

onBeforeUnmount(() => {
  unmounted = true;
  cancelAnimationFrame(rafId);
  window.removeEventListener("resize", resize);
  window.removeEventListener("pointerdown", onPointerDown);
  window.removeEventListener("pointerup", onPointerUp);
  motionQuery?.removeEventListener("change", updateMotion);
});
</script>

<template>
  <canvas
    ref="canvasRef"
    aria-hidden="true"
    class="fixed inset-0 z-0 w-full h-full pointer-events-none"
  ></canvas>
</template>
