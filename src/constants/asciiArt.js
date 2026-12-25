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

// Can't decide on a tier, then settles on the harshest one
const verdict = (choice) =>
  [..."SABCDF"].reduce(
    (row, letter, i) =>
      row + letter + (i === choice ? "]" : i + 1 === choice ? "[" : " "),
    choice === 0 ? "[" : " ",
  );
export const judging = [
  verdict(-1),
  ...[0, 1, 2, 3, 2, 1, 2, 3, 4, 3, 4].flatMap((i) => hold(verdict(i), 3)),
  ...hold(verdict(5), 18),
];
