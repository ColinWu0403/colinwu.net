// src/constants/asciiArt.js
// Text art for the stats on the About page. A list of strings is an animation:
// the first is what shows at rest. Keep each one to 13 characters or fewer.

const hold = (frame, count) => Array(count).fill(frame);
// Whole numbers from one to the other, leaving out the starting one
const path = (from, to) =>
  Array.from({ length: Math.abs(to - from) }, (_, i) =>
    to > from ? from + i + 1 : from - i - 1,
  );

// A progress bar. Anything above zero gets at least one mark.
export function gauge(value, size = 10) {
  const filled = value > 0 ? Math.max(1, Math.round(value * size)) : 0;
  return `[${"#".repeat(filled)}${".".repeat(size - filled)}]`;
}

// Table tennis: two paddles, a net and a ball. I'm on the left.
const table = (ball) => {
  const cells = [..." |    :    | "];
  cells[ball] = "o";
  return cells.join("");
};
export const pong = [
  table(3),
  ...path(3, 10).map(table),
  ...path(10, 2).map(table),
  ...path(2, 10).map(table),
  ...path(10, 0).map(table), // straight past me
  ...hold(table(0), 5),
  ...hold("   0 : 11", 16),
];

// Eats its way along a row of dots
const munch = (position) =>
  [..."  . . . . ."]
    .map((dot, i) => {
      if (i === position) return i % 2 ? "c" : "C"; // mouth opens and closes
      return i < position ? " " : dot;
    })
    .join("");
export const pacman = [
  munch(0),
  ...path(0, 10).flatMap((position) => hold(munch(position), 2)),
  ...hold("nom nom", 14),
];

// A block of text showing an audio waveform, for the campus tier list. The
// right edge lines up with the left, so copies can be placed end to end.
//   energy: 0 (flat line) to 1 (loud)
export function waveform(energy, cols = 160, rows = 9) {
  const middle = (rows - 1) / 2;
  const grid = Array.from({ length: rows }, () => Array(cols).fill(" "));
  const height = (col) => {
    const x = (col / cols) * Math.PI * 2;
    const swell = 0.55 + 0.45 * Math.sin(x * 2);
    const wave = 0.65 * Math.sin(x * 11) + 0.35 * Math.sin(x * 23 + 1);
    return Math.round(middle - wave * swell * energy * middle * 1.15);
  };
  const clamp = (row) => Math.min(rows - 1, Math.max(0, row));
  for (let col = 0; col < cols; col++) {
    const from = clamp(height(col));
    const to = clamp(height(col + 1));
    for (let r = Math.min(from, middle); r <= Math.max(from, middle); r++) {
      grid[r][col] = ":";
    }
    for (let r = Math.min(from, to); r <= Math.max(from, to); r++) {
      grid[r][col] = from === to ? "=" : "#";
    }
  }
  return grid.map((row) => row.join("")).join("\n");
}
