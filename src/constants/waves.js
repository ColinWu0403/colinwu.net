// src/constants/waves.js
// Every number that shapes the ASCII waves, for the full-screen background
// (AsciiWaves.vue) and single waves (AsciiWave.vue). Guide: components/waves.md

// Light to dense
export const RAMP = ".:-=+*#%@";
export const FRAME_MS = 1000 / 30;

// Colors per theme (mostly from tailwind.config.js). `ramp` swaps the characters.
export const INKS = {
  tone: { dark: "#4cc9f0", light: "#4cc9f0" },
  clip: { dark: "#7900ff", light: "#7900ff" },
  saw: { dark: "#4361EE", light: "#4361EE" },
  spectrum: { dark: "#45F414", light: "#45F414" },
  heartbeat: { dark: "#E80F58", light: "#E80F58" },
  // Not a theme color, so this one stands apart
  dots: { dark: "#FF8A3D", light: "#F26A00", ramp: "..::ooO0@" },
};

// Every wave follows this one slow curve, each a little behind the wave above.
// They bend together like ribbons, so they stay apart without being straight rows.
export const FLOW = {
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
//   rest: only for a single wave in a box: how far below the middle its resting line
//         sits (0 = middle, 1 = bottom), so waves that mostly go up still look centered
export const TRACES = [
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
    rest: 0.4,
  },
  {
    signal: "spectrum",
    style: "bars",
    length: 18,
    speed: 20,
    amp: 0.12,
    level: 0.9,
    rest: 1,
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

export const TAU = Math.PI * 2;
export const fract = (n) => n - Math.floor(n);
export const random = (n) => fract(Math.sin(n * 127.1) * 43758.5453); // stable per integer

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
export const SIGNALS = {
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
export const EFFECTS = [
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
export const CRUSH = 1;

// How a click spreads
export const RIPPLE = {
  intensity: 0.8, // 0 = no effect, 1 = heavy distortion
  speed: 520, // px/sec
  attack: 0.18, // sec to ease in once the front arrives
  decay: 1.1, // sec for the distortion to fade at one spot
  reach: 420, // px; higher = travels further before dying out
  life: 5, // sec before it is dropped
};
export const MAX_RIPPLES = 6;
