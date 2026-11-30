/**
 * SINGLE SOURCE OF TRUTH for all portfolio content.
 *
 * All content below is from information Tamer verified directly. Nothing is
 * invented — where a detail (dates, links, metrics) was not provided, it is
 * intentionally omitted rather than guessed. The page is driven entirely by
 * this file, so content never requires touching the UI code.
 */

export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  role: string;
  tech: string[];
  year: string;
  links: { label: string; url: string }[];
  highlight?: string;
  /** Short "how it works" points, shown on the featured card. */
  highlights?: string[];
  /** Small practical note under the links (e.g. hardware requirements). */
  note?: string;
  /** Private projects show no links and a "Private" marker. */
  isPrivate?: boolean;
  /** Coming-soon projects show a "Coming Soon" badge and no live links. */
  comingSoon?: boolean;
  /** Shown as a large spotlight card above the grid. */
  featured?: boolean;
  /** Screenshot path under /public (base path is prefixed at render time). */
  image?: string;
  imageAlt?: string;
  /** Accent color for this project's card (hex). */
  accent: string;
}

export interface ExperienceItem {
  role: string;
  org: string;
  period?: string;
  bullets: string[];
}

export interface EducationItem {
  school: string;
  program: string;
  period: string;
  details: string[];
}

export interface Profile {
  name: string;
  title: string;
  tagline: string;
  seeking: string;
  email?: string;
  socials: { label: string; url: string }[];
  /** Résumé PDF under /public (base path is prefixed at render time). */
  resumePdf?: string;
}

export const profile: Profile = {
  name: "Tamer Shoukri",
  // Factual, derived only from verified info (CS student at Western).
  title: "Computer Science Student · Software Developer",
  tagline: "Building polished software that solves real problems.",
  seeking: "Open to internships & co-ops",
  // Contact details + résumé confirmed by Tamer 2026-11-20.
  email: "tamershoukri321@gmail.com",
  socials: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/tamer-shoukri-58441b3a5/" },
    { label: "Email", url: "mailto:tamershoukri321@gmail.com" },
    { label: "GitHub", url: "https://github.com/Tamer-Shoukri" },
  ],
  resumePdf: "/Tamer_Shoukri_Resume.pdf",
};

/** Reusable skill list (verified). */
export const skills: string[] = [
  "Python",
  "Java",
  "C",
  "SQL",
  "TypeScript",
  "JavaScript",
  "HTML",
  "CSS",
  "R",
  "Git",
  "GitHub",
  "VS Code",
  "Linux",
  "API Integration",
  "Automation",
  "Software Testing",
];

/**
 * Projects, in display order. A `featured` project gets the large spotlight
 * card; the rest render in the grid below it.
 */
export const projects: Project[] = [
  {
    id: "ninja-motion",
    name: "Ninja Motion",
    tagline: "Fruit Ninja you play with your body.",
    description:
      "A browser game where your webcam is the controller. You slice flying fruit by swinging your actual hands — a cut only lands when your fingertip sweeps through the fruit fast enough, so it feels like a real blade.",
    role: "Solo developer",
    tech: ["TypeScript", "MediaPipe", "Computer Vision", "Canvas", "Vite"],
    year: "2026",
    links: [
      { label: "Play", url: "https://tamer-shoukri.github.io/ninja-motion/" },
      { label: "Code", url: "https://github.com/Tamer-Shoukri/ninja-motion" },
    ],
    highlights: [
      "Real-time finger tracking with Google MediaPipe, fully on-device",
      "Speed-gated slicing: cuts follow your swipe angle; 3+ fruit in one swipe is a combo",
      "One Euro filtering + per-hand blades to kill jitter and phantom cuts",
      "Classic and 60-second Arcade modes with freeze and frenzy power-ups",
    ],
    note: "Best with a webcam in desktop Chrome · mouse/touch fallback included",
    featured: true,
    image: "/projects/ninja-motion.jpg",
    imageAlt: "Ninja Motion gameplay: one swipe cuts an orange and two strawberries in half, with juice and a 3 fruit combo banner",
    accent: "#8ee6c8",
  },
  {
    id: "math-tug-of-war",
    name: "Math Tug-of-War",
    tagline: "A 2D browser arcade game.",
    description:
      "A two-player arcade game where players race to answer math questions — every correct answer pulls a shared rope toward their side, and the first to drag the opponent past the boundary wins. Hot streaks trigger power pulls, wrong answers lock you out so mashing loses ground, and animated characters strain, stumble and celebrate. Local two-player or vs a difficulty-scaled AI.",
    role: "Solo developer",
    tech: ["Phaser 3", "TypeScript", "Vite"],
    year: "2026",
    links: [
      { label: "Play", url: "https://tamer-shoukri.github.io/math-tug-of-war/" },
      { label: "Code", url: "https://github.com/Tamer-Shoukri/math-tug-of-war" },
    ],
    image: "/projects/math-tug-of-war.jpg",
    imageAlt: "Math Tug-of-War gameplay: the blue player lands a power pull as the red player strains near the line, with a cheering crowd",
    accent: "#7fb0e6",
  },
  {
    id: "d4c",
    name: "D4C — Weather & Market Prediction",
    tagline: "Coming soon.",
    description:
      "A research platform combining weather forecasting and prediction-market analysis. A full showcase — including how it was built and the thinking behind it — is coming soon.",
    role: "Developer",
    tech: ["Python", "Data Pipelines", "Forecasting"],
    year: "",
    links: [],
    comingSoon: true,
    accent: "#d6b98a",
  },
];

/** Experience — matches Tamer's résumé (updated 2026-11-20). */
export const experience: ExperienceItem[] = [
  {
    role: "Benchmark Engineer",
    org: "AfterQuery Experts",
    period: "2026",
    bullets: [
      "Design benchmark tasks and scoring criteria to evaluate AI model reasoning, accuracy, and problem-solving.",
      "Review model outputs, identify recurring failure patterns, and document findings.",
    ],
  },
  {
    role: "AI Trainer, Project Aether",
    org: "Outlier",
    period: "2025 — 2026",
    bullets: [
      "Evaluate AI-generated responses for accuracy, reasoning, and quality; analyze prompts and provide written feedback.",
    ],
  },
  {
    role: "Computer Technician",
    org: "Self-Employed",
    period: "2022 — 2025",
    bullets: ["Built custom PCs, upgraded components, and diagnosed hardware and software issues for clients."],
  },
  {
    role: "Site Operator",
    org: "Deco Windshield Repair",
    period: "2025 — 2026",
    bullets: ["Managed daily site operations and sales."],
  },
  {
    role: "Cashier & Sales Associate",
    org: "London Rock Comic Con",
    period: "2024 — 2026",
    bullets: ["Handled sales and inventory."],
  },
];

export const education: EducationItem[] = [
  {
    school: "Western University",
    program: "Bachelor of Science in Computer Science · Pursuing a Minor in Statistics",
    period: "Expected 2028",
    details: [],
  },
];
