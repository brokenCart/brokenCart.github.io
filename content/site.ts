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
    ubuntu: "https://www.reddit.com/r/linuxmemes/search/?q=ubuntu&restrict_sr=1&sort=top&t=all",
    // Put your résumé at public/resume.pdf and set this to "/resume.pdf".
    resume: "" as string,
  },
};

// How many entries the home page shows per timeline. When a list is longer,
// a "Full history" link to /experience appears. Keep lists newest first.
export const HOME_TIMELINE_LIMIT = 3;

export type TimelineEntry = {
  dates: string;
  title: string;
  org: string;
  description?: string;
  current?: boolean;
};

export const experience: TimelineEntry[] = [
  {
    dates: "Aug 2026 – Present",
    title: "Teaching Assistant",
    org: "BITS Pilani Library",
    description:
      "Part of the student team maintaining and improving the BITS Pilani Library website.",
    current: true,
  },
  {
    dates: "Feb 2026 – Present",
    title: "Back End Developer",
    org: "Students' Union Technical Team, BITS Pilani",
    current: true,
  },
];

export const volunteering: TimelineEntry[] = [
  {
    dates: "Jun 2026 – Present",
    title: "Project Co-Lead, Pilani Ki Pathshala",
    org: "Nirmaan Organization, BITS Pilani chapter",
    current: true,
  },
  {
    dates: "Sep 2025 – Jun 2026",
    title: "Volunteer, Pilani Ki Pathshala",
    org: "Nirmaan Organization, BITS Pilani chapter",
    description: "Taught underprivileged kids in Pilani, Rajasthan.",
  },
];

// How many projects the home page shows. When there are more, an
// "All projects" link to /projects appears. Keep the list newest first.
export const HOME_PROJECTS_LIMIT = 3;

// Each project gets its own page at /projects/<slug>/. The short description
// shows in the list; the full write-up lives in content/projects/<slug>.md
// (if that file is missing, the page falls back to the short description).
export type Project = {
  slug: string;
  year: string;
  name: string;
  description: string;
  tags: string[];
  /** Source code link, shown on the project's page. */
  repo?: string;
  /** Live site link, shown on the project's page. */
  live?: string;
};

export const projects: Project[] = [
  {
    slug: "all-ac",
    year: "2026",
    name: "all ac",
    description:
      "A tracker for DSA problems solved across sheets and platforms. Problems are the unit and sheets are views, so a problem ticked once counts in every sheet that lists it.",
    tags: ["TypeScript", "Next.js", "Supabase"],
    repo: "https://github.com/brokenCart/all-ac",
    live: "https://all-ac.vercel.app",
  },
  {
    slug: "shade",
    year: "2026",
    name: "shade",
    description:
      "A daily color-clue game for Reddit, vibecoded for the Game of the Day Hackathon 2026. Players guess a secret color from yesterday's winning clue, then write and vote on clues for tomorrow's puzzle.",
    tags: ["TypeScript", "Devvit", "Redis"],
    repo: "https://github.com/brokenCart/shade",
  },
  {
    slug: "bosm-2026",
    year: "2026",
    name: "BOSM 2026 backend",
    description:
      "The backend for BOSM, BITS Pilani's annual inter-college sports fest: team registration and online payments, department portals, ticket and merch sales, and the fest app. The fest made over ₹1 crore in revenue through it.",
    tags: ["Python", "Django", "Celery", "PostgreSQL"],
  },
  {
    slug: "coding-agent",
    year: "2026",
    name: "coding-agent",
    description:
      "A toy terminal coding agent for Python. Give it a task in plain English and it uses an LLM (via OpenRouter) to explore, read, write and run files inside a sandboxed folder, looping on tool calls until it has an answer.",
    tags: ["Python", "OpenRouter"],
    repo: "https://github.com/brokenCart/coding-agent",
  },
];
