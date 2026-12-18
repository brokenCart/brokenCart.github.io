// All the text on the home page lives here. Edit this file to update the site.

export const site = {
  name: "Yatharth Gupta",
  greeting: "Hi, I'm Yatharth.",
  intro:
    "I'm pursuing B.E. Electrical & Electronics Engineering at BITS Pilani. Alongside coursework, I'm teaching myself backend, systems and AI/ML engineering, mostly by building small things.",
  description:
    "Yatharth Gupta, B.E. EEE at BITS Pilani, learning backend, systems and AI/ML engineering.",
  url: "https://brokencart.github.io",
  email: "yathartgpta@gmail.com",
  links: {
    github: "https://github.com/brokenCart",
    linkedin: "https://www.linkedin.com/in/yatharth-gpta",
    // Put your résumé at public/resume.pdf and set this to "/resume.pdf".
    resume: "" as string,
  },
};

/** A month, as YYYY-MM. */
type Month = `${number}-${number}`;

// The home page shows current roles. Give a role an `end` when it finishes and
// it moves to the full list at /experience/, which groups roles by `org`
// (spell it the same way each time). Order here doesn't matter: both pages
// sort by date.
export type Role = {
  start: Month;
  end?: Month;
  title: string;
  org: string;
  description?: string;
};

export const experience: Role[] = [
  {
    start: "2026-08",
    title: "Teaching Assistant",
    org: "BITS Pilani Library",
    description:
      "Part of the student team maintaining and improving the BITS Pilani Library website.",
  },
  {
    start: "2026-02",
    title: "Back End Developer",
    org: "Students' Union Technical Team, BITS Pilani",
  },
];

export const volunteering: Role[] = [
  {
    start: "2026-06",
    title: "Project Co-Lead, Pilani Ki Pathshala",
    org: "Nirmaan Organization, BITS Pilani chapter",
  },
  {
    start: "2025-09",
    end: "2026-06",
    title: "Volunteer, Pilani Ki Pathshala",
    org: "Nirmaan Organization, BITS Pilani chapter",
    description: "Taught underprivileged kids in Pilani, Rajasthan.",
  },
];

// Listed in this order. Each project gets its own page at /projects/<slug>/.
// The short description shows in the list; the full write-up lives in content/projects/<slug>.md
// (if that file is missing, the page falls back to the short description).
export type Project = {
  slug: string;
  year: string;
  name: string;
  description: string;
  /** Shown on the home page. Every project is listed at /projects/. */
  pinned?: boolean;
  /** Source code link, shown on the project's page. */
  repo?: string;
  /** Live site link, shown on the project's page. */
  live?: string;
};

export const projects: Project[] = [
  {
    slug: "diel",
    pinned: true,
    year: "2026",
    name: "Diel",
    description:
      "A health tracker for water, food, workouts and sleep, vibecoded as an installable web app. Entries are saved on the device first and synced in the background, so logging works without a connection.",
    repo: "https://github.com/brokenCart/diel",
  },
  {
    slug: "all-ac",
    pinned: true,
    year: "2026",
    name: "all-AC",
    description:
      "A tracker for DSA problems solved across sheets and platforms. Problems are the unit and sheets are views, so a problem ticked once counts in every sheet that lists it.",
    repo: "https://github.com/brokenCart/all-ac",
    live: "https://all-ac.vercel.app",
  },
  {
    slug: "shade",
    year: "2026",
    name: "shade",
    description:
      "A daily color-clue game for Reddit, vibecoded for the Game of the Day Hackathon 2026. Players guess a secret color from yesterday's winning clue, then write and vote on clues for tomorrow's puzzle.",
    repo: "https://github.com/brokenCart/shade",
  },
  {
    slug: "bosm-2026",
    pinned: true,
    year: "2026",
    name: "BOSM 2026",
    description:
      "The backend for BOSM, BITS Pilani's annual inter-college sports fest: team registration and online payments, department portals, ticket and merch sales, and the fest app. The fest made over ₹1 crore in revenue through it.",
  },
  {
    slug: "coding-agent",
    year: "2026",
    name: "coding-agent",
    description:
      "A toy terminal coding agent for Python. Give it a task in plain English and it uses an LLM (via OpenRouter) to explore, read, write and run files inside a sandboxed folder, looping on tool calls until it has an answer.",
    repo: "https://github.com/brokenCart/coding-agent",
  },
];
