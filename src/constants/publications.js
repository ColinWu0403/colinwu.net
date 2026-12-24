// src/constants/publications.js

// Any of these name forms gets bolded in author lists
export const MY_NAMES = ["Colin Wu"];

const IMAGE_DOMAIN = "images.colinwu.net";

// Teaser images live in R2 under publications/, resized by Cloudflare
export function pubImage(path, width = 600) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `https://${IMAGE_DOMAIN}/cdn-cgi/image/width=${width},quality=85,format=auto/${path}`;
}

// Venue type → chip color
export const VENUE_TYPES = {
  conference: { color: "#4361EE" }, // blueish
  journal: { color: "#AD49E1" }, // violet
  workshop: { color: "#fb5607" }, // orange
  poster: { color: "#E80F58" }, // magenta
  demo: { color: "#7900ff" }, // purple
  preprint: { color: "#6c6c6c" }, // gray
  thesis: { color: "#c99400" }, // gold
};

export const AWARDS = {
  "best-paper": {
    label: "Best Paper",
    icon: "fas fa-trophy",
    color: "#c99400",
  },
  "honorable-mention": {
    label: "Honorable Mention",
    icon: "fas fa-medal",
    color: "#c99400",
  },
  "distinguished-paper": {
    label: "Distinguished Paper",
    icon: "fas fa-award",
    color: "#c99400",
  },
  "best-paper-nominee": {
    label: "Best Paper Nominee",
    icon: "fas fa-medal",
    color: "#c99400",
  },
  "best-demo": { label: "Best Demo", icon: "fas fa-trophy", color: "#c99400" },
  oral: { label: "Oral", icon: "fas fa-microphone", color: "#0ea5b7" },
  spotlight: { label: "Spotlight", icon: "fas fa-star", color: "#0ea5b7" },
};

// Shown only when a paper isn't published yet
export const STATUSES = {
  "to-appear": { label: "To Appear", color: "#4361EE" },
  "under-review": { label: "Under Review", color: "#6c6c6c" },
};

export const LINK_TYPES = {
  pdf: { label: "PDF", icon: "fas fa-file-pdf", color: "#E80F58" },
  arxiv: { label: "arXiv", icon: "ai ai-arxiv", color: "#b31b1b" },
  doi: { label: "DOI", icon: "fas fa-link", color: "#4361EE" },
  code: { label: "Code", icon: "fab fa-github", color: "#6c6c6c" },
  video: { label: "Video", icon: "fas fa-play", color: "#ff0000" },
  slides: {
    label: "Slides",
    icon: "fas fa-person-chalkboard",
    color: "#fb5607",
  },
  poster: { label: "Poster", icon: "fas fa-image", color: "#AD49E1" },
  project: { label: "Project", icon: "fas fa-globe", color: "#0ea5b7" },
  library: {
    label: "Library Record",
    icon: "fas fa-building-columns",
    color: "#c99400",
  },
};

// Placeholders and unannounced papers go here. The build drops this whole array
// from production; a runtime filter would still ship the text in the public JS.
const draftPublications = import.meta.env.DEV
  ? [
      {
        id: "ms-thesis-2028",
        selected: true,
        title:
          "Making Sense of Passive Health Data: Designing Representations for Everyday Self-Tracking",
        authors: [{ name: "Colin Wu" }],
        venue: {
          short: "M.S. Thesis",
          full: "Master's Thesis, Department of Computer Science and Engineering, Texas A&M University",
          type: "thesis",
        },
        date: "2028-05-15",
        image: null,
        links: [
          { type: "pdf", url: "#" },
          { type: "library", url: "#" },
        ],
      },
      {
        id: "imwut27-ambient-feedback",
        selected: true,
        status: "to-appear",
        title:
          "Glance, Then Act: Designing Ambient Feedback for Smartwatch-Based Stress Sensing",
        authors: [
          { name: "Colin Wu" },
          { name: "Morgan Lee" },
          { name: "Jordan Patel" },
        ],
        venue: {
          short: "IMWUT",
          full: "Proceedings of the ACM on Interactive, Mobile, Wearable and Ubiquitous Technologies",
          type: "journal",
          volume: 11,
          issue: 3,
          presentedAt: "UbiComp/ISWC 2027",
        },
        date: "2027-09-01",
        image: null,
        links: [{ type: "arxiv", url: "#" }],
      },
      {
        id: "cscw27-caregivers",
        selected: false,
        title:
          "Shared Screens, Shared Worries: How Family Caregivers Coordinate Around Health Tracking Data",
        authors: [
          { name: "Riley Chen", equal: true },
          { name: "Colin Wu", equal: true },
          { name: "Morgan Lee" },
        ],
        venue: {
          short: "CSCW 2027",
          full: "Proceedings of the ACM on Human-Computer Interaction (CSCW)",
          type: "journal",
          volume: 11,
          issue: "CSCW2",
          presentedAt: "CSCW 2027",
        },
        award: { type: "honorable-mention" },
        date: "2027-10-15",
        image: null,
        links: [
          { type: "pdf", url: "#" },
          { type: "doi", url: "#" },
        ],
      },
      {
        id: "dis27-pictorial",
        selected: false,
        title:
          "Sketching the Invisible: A Pictorial on Representing Uncertainty in Personal Health Data",
        authors: [{ name: "Colin Wu" }, { name: "Sam Rivera" }],
        venue: {
          short: "DIS 2027",
          full: "Proceedings of the 2027 ACM Designing Interactive Systems Conference",
          type: "conference",
          track: "Pictorial",
        },
        award: { type: "best-paper-nominee" },
        date: "2027-07-08",
        image: null,
        links: [{ type: "pdf", url: "#" }],
      },
      {
        id: "chi27-llm-reliance",
        selected: true,
        title:
          "Trust Me, I'm a Chatbot: How People Calibrate Reliance on LLM Health Advice",
        authors: [
          { name: "Alex Kim", equal: true },
          { name: "Colin Wu", equal: true },
          { name: "Jordan Patel" },
          { name: "Sam Rivera" },
        ],
        venue: {
          short: "CHI 2027",
          full: "Proceedings of the 2027 CHI Conference on Human Factors in Computing Systems",
          type: "conference",
          track: "Full Paper",
        },
        award: { type: "honorable-mention" },
        date: "2027-04-26",
        image: null,
        links: [
          { type: "pdf", url: "#" },
          { type: "doi", url: "#" },
          { type: "video", url: "#" },
        ],
      },
      {
        id: "under-review-wearables",
        selected: false,
        status: "under-review",
        title:
          "Passive Sensing, Active Questions: What People Want to Know About Their Wearable Data",
        authors: [{ name: "Colin Wu" }, { name: "Morgan Lee" }],
        venue: {
          short: "Manuscript",
          full: "Manuscript under review",
          type: "preprint",
        },
        date: "2027-01-15",
        image: null,
        links: [],
      },
      {
        id: "neurips26-ws-health",
        selected: false,
        title: "Explaining Uncertainty in Clinical LLM Outputs to Non-Expert Users",
        authors: [{ name: "Colin Wu" }, { name: "Taylor Nguyen" }],
        venue: {
          short: "NeurIPS 2026 Workshop",
          full: "NeurIPS 2026 Workshop on Generative AI for Health",
          type: "workshop",
          track: "Workshop Paper",
        },
        date: "2026-12-12",
        image: null,
        links: [{ type: "pdf", url: "#" }],
      },
      {
        id: "emnlp26-probing",
        selected: true,
        title:
          "Do Hidden States Know When the Answer Is Wrong? Probing Correctness Signals in LLMs",
        authors: [
          { name: "Colin Wu" },
          { name: "Taylor Nguyen" },
          { name: "Jordan Patel" },
        ],
        venue: {
          short: "EMNLP 2026",
          full: "Proceedings of the 2026 Conference on Empirical Methods in Natural Language Processing",
          type: "conference",
          track: "Main Conference",
        },
        award: { type: "oral", note: "Top 3%" },
        date: "2026-11-10",
        image: null,
        links: [
          { type: "pdf", url: "#" },
          { type: "arxiv", url: "#" },
          { type: "code", url: "#" },
        ],
      },
      {
        id: "uist26-demo",
        selected: false,
        title: "PulseBoard: A Tangible Display for Sharing Wearable Data at Home",
        authors: [{ name: "Jamie Ortiz" }, { name: "Colin Wu" }],
        venue: {
          short: "UIST 2026",
          full: "Adjunct Proceedings of the 39th Annual ACM Symposium on User Interface Software and Technology",
          type: "demo",
          track: "Demo",
        },
        award: { type: "best-demo" },
        date: "2026-10-20",
        image: null,
        links: [
          { type: "pdf", url: "#" },
          { type: "video", url: "#" },
        ],
      },
      {
        id: "ubicomp26-poster",
        selected: false,
        title: "Toward Glanceable Summaries of Continuous Physiological Signals",
        authors: [{ name: "Colin Wu" }, { name: "Morgan Lee" }],
        venue: {
          short: "UbiComp/ISWC 2026",
          full: "Adjunct Proceedings of the 2026 ACM International Joint Conference on Pervasive and Ubiquitous Computing",
          type: "poster",
          track: "Poster",
        },
        date: "2026-10-05",
        image: null,
        links: [
          { type: "pdf", url: "#" },
          { type: "poster", url: "#" },
        ],
      },
      {
        id: "chi26-lbw-glanceable",
        selected: false,
        title: "Designing Glanceable Visualizations for Everyday Wellness Data",
        authors: [
          { name: "Sam Rivera" },
          { name: "Colin Wu" },
          { name: "Alex Kim" },
        ],
        venue: {
          short: "CHI EA 2026",
          full: "Extended Abstracts of the 2026 CHI Conference on Human Factors in Computing Systems",
          type: "poster",
          track: "Late-Breaking Work",
        },
        date: "2026-04-15",
        image: null,
        links: [
          { type: "pdf", url: "#" },
          { type: "poster", url: "#" },
        ],
      },
    ]
  : [];

// Real, public entries go here
const publications = [...draftPublications];

export const sortedPublications = [...publications].sort(
  (a, b) => new Date(b.date) - new Date(a.date),
);

export const selectedPublications = sortedPublications.filter(
  (p) => p.selected,
);

export function publicationsByYear() {
  const map = new Map();
  for (const p of sortedPublications) {
    const year = p.date.slice(0, 4);
    if (!map.has(year)) map.set(year, []);
    map.get(year).push(p);
  }
  return [...map.entries()]; // already newest-first
}
