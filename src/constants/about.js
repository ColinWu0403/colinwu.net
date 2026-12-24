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

export const bio = [
  [
    "Hello! I'm Colin Wu / 吳其澤.\n\nI'm a master's student studying Computer Science at Texas A&M, and I want to be a researcher. I was born in Belize City, Belize 🇧🇿 and lived there until leaving for college. I also identify as Taiwanese 🇹🇼, as my parents are from there.",
  ],
  [
    "Outside of computers, I play the piano, make ",
    {
      icon: "fas fa-music",
      label: "my SoundCloud",
      url: "https://soundcloud.com/lyenzmusic",
    },
    ", and write about random stuff on my ",
    { text: "blog", url: "/blog" },
    ". I also like hiking and ",
    { icon: "fas fa-camera", label: "gallery", url: "/gallery" },
    " wherever I end up.",
  ],
];

// Each stat is a label, a small ASCII picture, and a description.
//   gauge: 0-1, drawn as a bar      art: any short text, instead of a gauge
//   doomed: the bar tries to fill up, then falls back
export const stats = [
  {
    label: "Siblings",
    art: "o  o  ^.^",
    parts: ["3 total. 2 human, 1 cat (pictured)."],
  },
  {
    label: "Diet",
    art: "nom nom",
    parts: [
      "Documentation: ",
      {
        icon: "fas fa-utensils",
        label: "My Beli",
        url: "https://beliapp.co/profile/lyenz",
      },
      ".",
    ],
  },
  {
    label: "International tournament win rate",
    gauge: 0,
    doomed: true,
    parts: [
      {
        text: "0%",
        url: "https://ranking.ittf.com/#/players/profile/146193/stats",
      },
      ". Nobody has ever lost to me.",
    ],
  },
  {
    label: "Countries photographed",
    gauge: 8 / 195,
    parts: [{ text: "8", url: "/gallery" }, " down, about 187 to go."],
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
      { text: "Title Fight", url: "/blog/2026_June_Music" },
      { text: "2hollis", url: "/blog/2026_November_Music" },
      "Jane Remover",
      "Frost Children",
      "Penfold",
    ],
  },
  {
    label: "Albums",
    items: [
      { text: "Hyperview", url: "/blog/2026_June_Music" },
      { text: "Victory", url: "/blog/2026_July_Music" },
      { text: "Pylon", url: "/blog/2026_September_Music" },
      { text: "A Stranger To You", url: "/blog/2026_October_Music" },
      { text: "Pirouette", url: "/blog/2026_November_Music" },
    ],
  },
  { label: "Film & TV", items: [] },
  { label: "Games", items: [] },
  { label: "Books", items: [] },
];
