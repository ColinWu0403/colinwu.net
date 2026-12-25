// src/constants/campuses.js
// Everything on the campus tier list page.
//
// To add a school:
//   1. Save its logo in public/colleges/ (square-ish, about 200px, webp or svg)
//   2. Add { name, logo } to a tier below. `name` is what shows on hover.
//      Optional `bg` changes the tile color, for logos that don't suit white.
// To move a school, move its line to another tier.

export const title = "Campus Tier List";
export const intro =
  "This is the correct opinion. Ranked only by how pretty the campus is.";

// wave: which wave plays behind the row: tone, dots, clip, heartbeat, spectrum or saw
// size: how tall it is, from 0 (flat line) to 1 (fills the row)
// A tier that isn't a grade can use an icon (Font Awesome) in place of the letter,
// with its name shown on hover, and a repeating text pattern in place of the wave.
export const tiers = [
  {
    tier: "S",
    wave: "spectrum",
    size: 0.85,
    color: { dark: "#ffd627", light: "#c99400" },
    schools: [
      { name: "Brown University", logo: "brown.webp" },
      { name: "University of Notre Dame", logo: "notre-dame.webp" },
    ],
  },
  {
    tier: "A",
    wave: "saw",
    size: 0.7,
    color: { dark: "#17FFC4", light: "#0FB894" },
    schools: [
      { name: "Purdue University", logo: "purdue.svg", bg: "#CFB991" },
      { name: "Northeastern University", logo: "northeastern.webp" },
    ],
  },
  {
    tier: "B",
    wave: "tone",
    size: 0.6,
    color: { dark: "#4cc9f0", light: "#4361EE" },
    schools: [
      { name: "MIT", logo: "mit.webp" },
      { name: "Berklee College of Music", logo: "berklee.webp" },
      { name: "Rhode Island School of Design", logo: "risd.webp" },
    ],
  },
  {
    tier: "C",
    wave: "clip",
    size: 0.5,
    color: { dark: "#AD49E1", light: "#AD49E1" },
    schools: [
      { name: "Harvard University", logo: "harvard.webp" },
      { name: "Tulane University", logo: "tulane.webp" },
      { name: "National Taiwan University", logo: "ntu.webp" },
    ],
  },
  {
    tier: "D",
    wave: "dots",
    size: 0.4,
    color: { dark: "#FF8A3D", light: "#F26A00" },
    schools: [
      { name: "Texas A&M University", logo: "tamu.svg" },
      { name: "University of South Florida", logo: "usf.webp" },
      {
        name: "National Yang Ming Chiao Tung University",
        logo: "nycu.webp",
      },
      { name: "National Tsing Hua University", logo: "nthu.webp" },
      { name: "Wentworth Institute of Technology", logo: "wentworth.webp" },
    ],
  },
  {
    tier: "F",
    wave: "heartbeat",
    size: 0.35,
    color: { dark: "#E80F58", light: "#E80F58" },
    schools: [
      { name: "Purdue University in Indianapolis", logo: "purdue-indy.webp" },
    ],
  },
  {
    tier: "Want to visit",
    icon: "fas fa-plane",
    pattern: "-  -  -  -  -  >    ",
    color: { dark: "#C9C6DD", light: "#5B5675" },
    schools: [
      { name: "University of Washington", logo: "washington.webp" },
      { name: "Carnegie Mellon University", logo: "cmu.webp" },
      { name: "Georgia Tech", logo: "georgia-tech.webp" },
      { name: "University of Michigan", logo: "michigan.webp" },
      { name: "Northwestern University", logo: "northwestern.webp" },
    ],
  },
];
