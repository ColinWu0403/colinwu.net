// src/utils/useAsciiCanvas.js
// Draws ASCII waves on a canvas: the character grid, animation loop and click
// distortion shared by AsciiWaves.vue and AsciiWave.vue.
import { watch, onMounted, onBeforeUnmount } from "vue";
import { useTheme } from "./useTheme";
import {
  RAMP,
  FRAME_MS,
  SIGNALS,
  EFFECTS,
  CRUSH,
  RIPPLE,
  MAX_RIPPLES,
  TAU,
  fract,
  random,
} from "../constants/waves";

// Options (fontSize, speed and inks are functions, so changes are picked up):
//   fontSize, speed: numbers
//   inks: list of { dark, light, ramp? }, one per wave
//   layers: called every frame with the grid and time. Returns one item per ink:
//     { trace, curve(x), loudness(x), height }, with x in px and heights in rows
//   fade: optional, brightness (0-1) for a row, given its y and the height in px
export function useAsciiCanvas(
  canvasRef,
  { fontSize, speed, inks, layers, fade },
) {
  const { theme } = useTheme();

  let ctx = null;
  let atlas = null; // every glyph pre-drawn in every color, so a frame is just image copies
  let cols = 0;
  let rows = 0;
  let cellW = 0; // device pixels
  let cellH = 0;
  let colPx = 0; // css pixels
  let rowPx = 0;
  let strength; // per cell: 0-1 brightness
  let owner; // per cell: which ink is on top
  let rowFade; // per row: brightness multiplier
  let time = 0; // seconds
  let lastFrame = 0;
  let rafId = null;
  let motionQuery = null;
  let resizeObserver = null;
  let visibilityObserver = null;
  let onScreen = true;
  let ripples = [];
  let clickCount = 0;
  let pressed = null;
  let unmounted = false;

  function buildAtlas() {
    const dpr = window.devicePixelRatio || 1;
    const colors = inks();
    atlas = document.createElement("canvas");
    atlas.width = cellW * RAMP.length;
    atlas.height = cellH * colors.length;
    const a = atlas.getContext("2d");
    a.font = `500 ${fontSize() * dpr}px "IBM Plex Mono", monospace`;
    a.textAlign = "center";
    a.textBaseline = "middle";
    colors.forEach((ink, row) => {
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
    if (!canvas?.clientWidth || !canvas.clientHeight) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    cellW = Math.max(1, Math.round(fontSize() * 0.6 * dpr));
    cellH = Math.max(1, Math.round(fontSize() * 1.1 * dpr));
    cols = Math.ceil(canvas.width / cellW);
    rows = Math.ceil(canvas.height / cellH);
    colPx = (cellW / canvas.width) * canvas.clientWidth;
    rowPx = (cellH / canvas.height) * canvas.clientHeight;
    strength = new Float32Array(cols * rows);
    owner = new Uint8Array(cols * rows);
    const spacing = canvas.clientHeight / rows;
    rowFade = Float32Array.from({ length: rows }, (_, r) =>
      fade ? fade((r + 0.5) * spacing, canvas.clientHeight) : 1,
    );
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
    const faded = s * rowFade[r];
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

  // A cloud of dots streaming along the curve: tight when quiet, wide when loud
  function plotDots(trace, { curve, loudness, height }, ink) {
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

  function plotColumns(trace, { curve, loudness, height }, ink) {
    const signal = SIGNALS[trace.signal];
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
          plot(c, middle - d, level * (0.3 + 0.7 * (d / (reach || 1))), ink);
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
          plot(c, middle - d, s, ink);
          plot(c, middle + d, s, ink);
        }
        continue;
      }

      // Like a scope beam: the faster it moves, the dimmer the line
      const line = level * (0.7 + 0.3 / (bottom - top + 1));
      for (let r = top; r <= bottom; r++) plot(c, r, line, ink);
      // Faint fill back to the curve
      const fill = 0.14 * level;
      for (let r = bottom + 1; r <= middle; r++) plot(c, r, fill, ink);
      for (let r = middle; r < top; r++) plot(c, r, fill, ink);
    }
  }

  function draw() {
    if (!ctx || !cols) return;
    const canvas = canvasRef.value;
    const grid = { cols, rows, colPx, rowPx, width: canvas.clientWidth };
    strength.fill(0);
    layers(grid, time).forEach((layer, ink) => {
      if (layer.trace.style === "dots") plotDots(layer.trace, layer, ink);
      else plotColumns(layer.trace, layer, ink);
    });

    ctx.clearRect(0, 0, canvas.width, canvas.height);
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
    time += (Math.min(elapsed, 100) / 1000) * speed();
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
    // Counted even off screen, so every canvas on a page uses the same effect
    const effect = clickCount++ % EFFECTS.length;
    if (!onScreen) return;
    const box = canvasRef.value.getBoundingClientRect();
    ripples.push({
      x: e.clientX - box.left,
      y: e.clientY - box.top,
      start: time,
      effect,
    });
    if (ripples.length > MAX_RIPPLES) ripples.shift();
  }

  // Runs only while on screen. Visitors who ask for reduced motion get a still frame.
  function updateLoop() {
    cancelAnimationFrame(rafId);
    if (onScreen && !motionQuery.matches) rafId = requestAnimationFrame(tick);
  }

  onMounted(() => {
    const canvas = canvasRef.value;
    ctx = canvas.getContext("2d");
    motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionQuery.addEventListener("change", updateLoop);
    resizeObserver = new ResizeObserver(resize); // also runs once right away
    resizeObserver.observe(canvas);
    visibilityObserver = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      updateLoop();
    });
    visibilityObserver.observe(canvas);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    // Redraw the glyphs once the webfont is ready
    document.fonts
      .load(`500 ${fontSize()}px "IBM Plex Mono"`)
      .then(() => !unmounted && resize())
      .catch(() => {});
  });

  watch([theme, fontSize, inks], resize);

  onBeforeUnmount(() => {
    unmounted = true;
    cancelAnimationFrame(rafId);
    resizeObserver?.disconnect();
    visibilityObserver?.disconnect();
    motionQuery?.removeEventListener("change", updateLoop);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerup", onPointerUp);
  });
}
