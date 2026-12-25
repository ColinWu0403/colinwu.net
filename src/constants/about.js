// src/constants/about.js
// All the text on the About page.
//
// Text is a list of pieces: plain strings, or { text, url } for a link.
// - Put \n in a string to start a new line.
// - Use { icon, label, url } for an icon link. Icons are Font Awesome classes;
//   label is the hover tooltip and what screen readers say.
// - Links starting with "/" stay on this site; anything else opens a new tab.
// - Leave url as "" if you don't have it yet. It shows as plain text, with an
//   orange reminder on localhost only.

import { pong, pacman, judging } from "./asciiArt";
import { tiers } from "./campuses";

// Counted from the tier list, leaving out the ones I only want to visit
const campusCount = tiers
  .filter((tier) => tier.wave)
  .reduce((total, tier) => total + tier.schools.length, 0);

export const bio = [
  [
    "Hello! I'm Colin Wu (吳其澤, Wú Qízé).\n\nI'm a master's student studying Computer Science at Texas A&M, and I want to be a researcher. I was born in Belize City, Belize 🇧🇿 and lived there until leaving for college. I also identify as Taiwanese 🇹🇼, as my parents are from there.",
  ],
  [
    "Outside of computers, I play the piano, make ",
    {
      icon: "fas fa-music",
      label: "My SoundCloud",
      url: "https://soundcloud.com/lyenzmusic",
    },
    ", and write about random stuff on my ",
    { text: "blog", url: "/blog" },
    ". I also like hiking and ",
    { icon: "fas fa-camera", label: "My gallery", url: "/gallery" },
    " wherever I end up.",
  ],
];

// Each stat is a label, a small ASCII picture, and a description.
//   art: any short text, or a bar or animation from asciiArt.js
export const stats = [
  {
    label: "Siblings",
    art: "o  o  ^.^",
    parts: ["3 total. 2 human, 1 cat (pictured)."],
  },
  {
    label: "Diet",
    art: pacman,
    parts: [
      "Documentation Here: ",
      {
        icon: "fas fa-utensils",
        label: "My Beli: @lyenz",
        url: "https://beliapp.co/profile/lyenz",
      },
      ".",
    ],
  },
  {
    label: "Intl. tournament win rate",
    art: pong,
    parts: [
      {
        text: "0%",
        url: "https://ranking.ittf.com/#/players/profile/146193/stats",
      },
      ". Nobody has ever lost to me.",
    ],
  },
  {
    label: "Architecture Credentials",
    art: judging,
    parts: [
      `${campusCount} campuses. This is the `,
      { text: "correct opinion", url: "/campuses" },
      ".",
    ],
  },
  {
    label: "Website rebuilds",
    art: "v1 v2 v3",
    parts: ["3. This is the final version, like the last two."],
  },
];

// Interests by medium. Each item is a string or a link, like the text above.
// A row with no items is hidden on the live site.
export const interests = [
  {
    label: "Artists",
    items: [
      "Jane Remover",
      { text: "Title Fight", url: "/blog/2026_June_Music" },
      "Frost Children",
      "Porter Robinson【=◈︿◈=】",
    ],
  },
  {
    label: "Albums",
    items: [
      {
        text: "Revengeseekerz",
        url: "https://janeremover.bandcamp.com/album/revengeseekerz",
      },
      {
        text: "Hyperview",
        url: "/blog/2026_June_Music",
      },
      {
        text: "Chameleon",
        url: "https://traumaray.bandcamp.com/album/chameleon",
      },
      {
        text: "Nurture",
        url: "https://nurture.art/",
      },
      {
        text: "Imaginal Disk",
        url: "https://magdalenabay.bandcamp.com/album/imaginal-disk",
      },
    ],
  },
  {
    label: "Film & TV",
    items: [
      { text: "Dark", url: "https://dark.netflix.io/en" },
      "Vinland Saga",
      "Tron: Legacy",
      { text: "Look Back", url: "https://www.imdb.com/title/tt31711040/" },
    ],
  },
  { label: "Games", items: ["Warframe", "Minecraft"] },
];
