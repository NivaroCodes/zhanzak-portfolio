// All editable copy lives here. Replace placeholders as you add real content.

import type { EventEmblem, IconName, UsesMark } from './pixelMasks';

export const profile = {
  name: 'Zhanzak Muhammed',
  roles: ['Software Engineer', 'AI Engineer'],
  // Draft bio: replace with your own text.
  bio: 'Software engineer and AI engineer. I build software where clean code meets machine learning.',
  linkedin: 'https://www.linkedin.com/in/muhammed-zhanzak-1589883ba/',
  email: '', // add your email when you want it shown
  // Your timezone: the footer shows the time there.
  timezone: 'Asia/Qyzylorda',
  // The badge in the hero. Set state to 'available' or 'busy'. Placeholder label: replace it.
  status: { state: 'available' as 'available' | 'busy', label: 'Available for work' },
};

export type SocialKey = 'linkedin' | 'instagram' | 'telegram' | 'github' | 'x';

export const socials: { key: SocialKey; label: string; handle: string; href: string }[] = [
  {
    key: 'linkedin',
    label: 'LinkedIn',
    handle: '/in/muhammed-zhanzak-1589883ba',
    href: 'https://www.linkedin.com/in/muhammed-zhanzak-1589883ba/',
  },
  { key: 'instagram', label: 'Instagram', handle: '@2ucksec', href: 'https://www.instagram.com/2ucksec' },
  { key: 'telegram', label: 'Telegram', handle: '@software_scientist', href: 'https://t.me/software_scientist' },
  { key: 'github', label: 'GitHub', handle: 'NivaroCodes', href: 'https://github.com/NivaroCodes' },
  { key: 'x', label: 'X', handle: '@NivaroCodes', href: 'https://x.com/NivaroCodes' },
];

// Text for the terminal panel on the avatar. Replace the placeholders with your own data.
export const terminal = {
  // One terminal line per group.
  stack: [
    { group: 'languages', icon: 'code', items: ['Python', 'TypeScript', 'JavaScript'] },
    { group: 'backend', icon: 'gear', items: ['FastAPI', 'SQLAlchemy', 'Alembic', 'Pydantic', 'Node.js'] },
    { group: 'frontend', icon: 'blueprint', items: ['React', 'Next.js', 'Vite', 'React Router', 'Tailwind CSS', 'GSAP'] },
    { group: 'data', icon: 'chip', items: ['PostgreSQL', 'SQLite', 'Supabase', 'Cloudflare R2'] },
    {
      group: 'ai / ml',
      icon: 'spark',
      items: [
        'PyTorch',
        'Hugging Face Transformers',
        'TRL',
        'PEFT',
        'bitsandbytes',
        'Triton',
        'MediaPipe',
        'Google Gemini API',
      ],
    },
    { group: 'maps and viz', icon: 'star', items: ['Leaflet', 'OpenStreetMap', 'Recharts', 'React Flow', 'Three.js'] },
    { group: 'testing', icon: 'shield', items: ['pytest', 'Playwright', 'Zod'] },
    { group: 'devops', icon: 'rocket', items: ['Docker', 'GitHub Actions', 'Fly.io', 'Render', 'Railway', 'Vercel'] },
    { group: 'other', icon: 'star', items: ['Telegram Bot API', 'WhatsApp Green-API', 'Web Speech API'] },
  ],
  status: 'Building AI-powered tools and shipping hackathon prototypes.',
} satisfies { stack: { group: string; icon: IconName; items: string[] }[]; status: string };

export const navItems = [
  { label: 'Work', href: '/work' },
  { label: 'Now', href: '/now' },
  { label: 'About', href: '/about' },
  { label: 'Events', href: '/events' },
  { label: 'Lab', href: '/lab' },
  { label: 'Music', href: '/music' },
  { label: 'Uses', href: '/uses' },
  { label: 'Hall of Fame', href: '/hall-of-fame' },
  { label: 'Contact', href: '/contact' },
];

// Items of the bottom tab bar on small screens.
export const tabItems = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/work' },
  { label: 'Lab', href: '/lab' },
  { label: 'Music', href: '/music' },
  { label: 'Contact', href: '/contact' },
];

// The home page band. The first row moves left, the second moves right.
export const marqueeRows: { text: string; icon: IconName }[][] = [
  [
    { text: 'Software Engineer', icon: 'code' },
    { text: 'AI Engineer', icon: 'spark' },
    { text: 'Hackathons 2026', icon: 'flag' },
  ],
  [
    { text: 'Decentrathon', icon: 'chip' },
    { text: 'NASA Space Apps', icon: 'rocket' },
    { text: 'Genesis', icon: 'brush' },
    { text: 'Portfolio', icon: 'star' },
  ],
];

export type Stack = 'AI' | 'Web' | 'Security';

export const stacks: Stack[] = ['AI', 'Web', 'Security'];

export type Project = {
  slug: string;
  title: string;
  tag: string;
  stack: Stack[];
  // A path in public/projects/, for example "/projects/blue.png". Empty shows a pixel tile.
  coverImage?: string;
  // Optional screenshot shown below the Summary section on the project page.
  previewImage?: string;
  summary: string;
  problem: string;
  // A string shows as a paragraph. A list shows as numbered steps.
  approach: string | string[];
  result: string;
  links?: { label: string; href: string }[];
  role?: string;
  note?: string;
  // Technologies shown on the project page. "stack" above only drives the filters on /work.
  technologies?: string[];
};

export const projects: Project[] = [
  {
    slug: 'blue',
    title: 'Blue',
    tag: 'Digital safety',
    stack: ['AI', 'Web'],
    technologies: ['Python', 'FastAPI', 'PostgreSQL', 'Google Gemini', 'React', 'TypeScript'],
    summary: 'A workspace for analysts to review messages for signs of financial pyramid schemes.',
    problem:
      'Built for the SafeNet KZ hackathon. Blue brings suspicious Telegram and WhatsApp messages and the evidence behind their risk scores into one analyst workspace. The backend is a FastAPI service over PostgreSQL, with a background worker that processes messages through Google Gemini.',
    approach: [
      'Analysts review messages from Telegram and WhatsApp, filtered by source and risk.',
      'Each message shows highlighted passages that explain its assessment.',
      'Analysts record a decision and a comment for each message.',
    ],
    result:
      'Built the Gemini-based analysis service with quota handling, request deadlines and exponential backoff with jitter. Calibrated the confidence model ("signal clarity"), kept separate from the risk level, and handled sparse input. Typed the OpenAPI response models and connected the frontend to the live API, checked end to end in the browser. Built the Telegram connector for voluntary submissions: consent flow, analysis commands, data deletion and a 30-day retention sweep. Added test database isolation and safety checks.',
    role: 'AI backend and integration (team project)',
    note: 'The public demo runs on synthetic data.',
    coverImage: '',
    links: [{ label: 'GitHub', href: 'https://github.com/NivaroCodes/Blue' }],
  },
  {
    slug: 'roadvision-ai',
    title: 'RoadVision AI',
    tag: 'Computer vision',
    stack: ['AI', 'Web'],
    technologies: ['Python', 'FastAPI', 'SQLite', 'Leaflet', 'React', 'Vite'],
    summary: 'A platform for reporting road damage in Shymkent and tracking it on a shared map.',
    problem:
      'RoadVision AI gives residents and road services a common view of reported road defects. It combines photo reports, locations and follow-up in one interface.',
    approach: [
      'A resident submits a photo and the location of a defect for analysis.',
      'The report appears on a map and in a searchable register.',
      'Road-service staff review reports, and the dashboard summarizes them.',
    ],
    result:
      'Implemented the defect lifecycle and AI business rules on the backend. Prepared the RDD2022 training dataset and integrated the ML models. Added EXIF geolocation extraction and reverse geocoding for new reports. Built date-filtered analytics and defect views, plus the reporting and geocoder UI.',
    role: 'Backend and ML (team project)',
    note: 'Team project with two other contributors.',
    coverImage: '',
    links: [{ label: 'GitHub', href: 'https://github.com/NivaroCodes/RoadVision-AI' }],
  },
  {
    slug: 'mirror',
    title: 'Mirror',
    tag: 'Computer vision',
    stack: ['AI', 'Web'],
    technologies: ['TypeScript', 'MediaPipe', 'React', 'Vite'],
    summary: 'A browser fitness coach with rep counting and live form feedback.',
    problem:
      'Mirror turns a webcam into a workout feedback tool. It runs fully in the browser: MediaPipe estimates body position, and a motion engine counts repetitions and detects technique errors.',
    approach: [
      'The user enables the camera and starts an exercise.',
      'MediaPipe detects body landmarks, and the motion engine tracks movement phases.',
      'Mirror updates the rep count and gives feedback on form issues.',
    ],
    result:
      'Integrated the motion engine into the main branch and merged the workout screen. The pose service, motion detectors and workout UI were written by teammates.',
    role: 'Integration (team project)',
    note: 'Team project for ADMIT Hackathon 2026.',
    coverImage: '',
    links: [
      { label: 'GitHub', href: 'https://github.com/NivaroCodes/Mirror' },
      { label: 'Demo', href: 'https://mirror-six-snowy.vercel.app' },
    ],
  },
  {
    slug: 'tamyr',
    title: 'TAMYR',
    tag: 'Career navigation',
    stack: ['AI', 'Web'],
    technologies: ['Next.js', 'React', 'TypeScript', 'Capacitor', 'Node.js', 'PostgreSQL', 'Supabase'],
    summary:
      'A career-exploration and local tryout platform helping 9th-grade students in Karaganda reach real opportunities.',
    problem:
      'Built for YouthEra Hackathon 2026 (170 registered teams across Kazakhstan). Many teenagers outside major hubs leave not because of salaries alone, but because local career paths and entry requirements are invisible. TAMYR connects short skill preparation to a verified local tryout rather than becoming another course catalog.',
    approach: [
      'Academy (12 tracks, 60 chapters, 268 tasks) uses SkillGraph Bayesian estimation and FSRS spaced repetition to assess readiness.',
      'Opportunity Compiler and Debugger compute feasible routes to local activities or explain exact barriers (E01–E10) when an option is blocked.',
      'Coordinator dashboard aggregates anonymized demand and runs a capacity-constrained bipartite matching optimizer (up to 8 candidate activities) with data-minimization rules for minors.',
    ],
    result:
      'Built the Web/PWA (Next.js) and Android (React/Vite/Capacitor) clients with shared core and RU/KZ localization, backed by Node/PostgreSQL/Supabase with 15 FORCE RLS tables. Verified the end-to-end demo scenario and compiled an 11-page research and engineering dossier covering VLOAR/OVG metrics, 11 competitor benchmarks, and pilot economics.',
    role: 'Developer (team project)',
    note: 'Team Kernel Team · YouthEra Hackathon 2026 (12–14 Dec 2026).',
    coverImage: '',
    previewImage: '/projects/tamyr.webp',
    links: [
      { label: 'Live prototype', href: 'https://tamyr-youth.vercel.app/' },
      { label: 'GitHub', href: 'https://github.com/hackathon-kz/youthera-hackathon-2026-480-kernel-team' },
      { label: 'Presentation', href: 'https://canva.link/5ftssemh1l518n1' },
    ],
  },
];

// "place" is shown big on the left. logoImage: a path in public/achievements/. Empty shows a pixel medal.
// With no entries, the Awards section and the home page row are hidden.
export const achievements: { place: string; title: string; detail: string; logoImage?: string }[] = [];

export type Certificate = {
  title: string;
  event: string;
  year: number;
  role: string;
  team?: string;
  case: string;
  contribution: string[];
  result: string;
  links: { label: string; href: string }[];
  // A path under public/, for example "/certificates/nasa-space-apps-2026.pdf". Shows "View certificate".
  file?: string;
  // A path in public/certificates/. Empty shows a pixel icon.
  badgeImage?: string;
  // Shown on a card without "thumb" and "badgeImage". Empty shows a pixel certificate icon.
  icon?: IconName;
  // The event dates as shown on the certificate, for example "30–31 Oct 2026".
  dates?: string;
  // ISO start date, for example "2026-10-30". Used by the Journey timeline on the Events page.
  startDate?: string;
  // The 640px artwork made by scripts/make-cert-thumbs.mjs. Its "-pixel" file must sit beside it.
  thumb?: string;
};

export const certificates: Certificate[] = [
  {
    title: 'Decentrathon 6.0, AI Engineering track',
    icon: 'chip',
    event: 'Decentrathon 6.0 · Soup Kernel Challenge',
    year: 2026,
    role: 'Team Lead, kernel engineer',
    team: 'Offbeat (team of three)',
    case: 'Speed up Soup training for Qwen2.5-1.5B-Instruct on a Kaggle T4 with custom Triton kernels, or reduce memory use at the same quality.',
    contribution: [
      'Led a team of three and organized work on the kernel path.',
      'Wrote a custom Triton token-entropy kernel using an online log-sum-exp reduction, integrated into the TRL training path with a fallback to the original implementation for unsupported inputs.',
      'Studied the existing Triton code and the GPU path behind PyTorch training operations.',
    ],
    result:
      "Submitted on 31 October. Final acceptance depends on the jury's clean run. An early development benchmark showed about 1.08× faster training. This is not the final result.",
    links: [
      {
        label: 'Kaggle notebook',
        href: 'https://www.kaggle.com/code/zhanzakmuhammed/team-offbeat-soup-kernel-challenge-decentrathon-6',
      },
    ],
    file: '/certificates/decentrathon-6.pdf',
    dates: '30–31 Oct 2026',
    startDate: '2026-10-30',
    thumb: '/certificates/thumbs/decentrathon-6.webp',
  },
  {
    title: 'Genesis Hackathon 2026, ArtTech track',
    icon: 'brush',
    event: 'Genesis Hackathon 2026',
    year: 2026,
    role: 'Participant',
    team: 'Kernel',
    case: "Build a personal diary that turns one day's text, photos and a song into a visual memory with a short title.",
    contribution: [
      "Directed the product design and delivery, reviewed and merged the team's pull requests.",
      'Owned the backend: visual rules, API, storage and deployment, including a GitHub Actions keep-alive for the Render service.',
      'Set the frontend design direction and worked with the designer on the final screens.',
      'Prepared the submission package: README, demo video and documentation.',
    ],
    result: 'Participation. Solution submitted.',
    links: [
      { label: 'Live prototype', href: 'https://lumen-diary.onrender.com' },
      { label: 'GitHub', href: 'https://github.com/NivaroCodes/lumen-diary' },
    ],
    file: '/certificates/genesis-2026.png',
    dates: '19–29 Nov 2026, Astana',
    startDate: '2026-11-19',
    thumb: '/certificates/thumbs/genesis-2026.webp',
  },
  {
    title: 'NASA Space Apps Challenge 2026',
    icon: 'rocket',
    event: 'NASA Space Apps Challenge',
    year: 2026,
    role: 'Participant',
    team: 'Fatnerd',
    case: 'Create health monitoring software for astronauts on space missions.',
    contribution: [
      'Led product direction and integration of CrewSense, a non-clinical astronaut health-monitoring prototype.',
      'Set the scope and data-provenance rules, and supervised the FastAPI backend and its API contract.',
      'Verified the Day 087 demo through the dashboard and scan endpoints.',
      'Shaped the pitch, linking NASA Human Research Program research to personal-baseline monitoring, and presented all data as synthetic.',
    ],
    result:
      'Participation. The CrewSense prototype uses synthetic data and is not a clinically validated medical system.',
    links: [
      { label: 'CrewSense on GitHub', href: 'https://github.com/NivaroCodes/NASA-CrewSense-Health-Monitoring' },
      { label: 'LinkedIn post', href: 'https://www.linkedin.com/in/muhammed-zhanzak-1589883ba/' },
    ],
    file: '/certificates/nasa-space-apps-2026.png',
    dates: '14–15 Nov 2026',
    startDate: '2026-11-14',
    thumb: '/certificates/thumbs/nasa-space-apps-2026.webp',
  },
  {
    title: 'Christmas Hackathon 2026, ChristmasGame case',
    event: 'Christmas Hackathon · Nutcracker: Snow Solves Everything',
    year: 2026,
    role: 'Game core lead',
    case: 'Build a Christmas-themed game in 56 hours, with snow as a core mechanic rather than decoration.',
    contribution: [
      'Built the turn-based game core: the game scene, grid layout, a fixed turn-phase order, and level loading with wave spawning.',
      'Wrote the scoring module and a solver that finds winning move sequences for each level.',
      'Rebuilt the game loop into real time with a player-controlled Nutcracker, a fixed-step tick and cursor aiming.',
      'Fixed audio and touch input, and packaged the game as an Android APK with Capacitor.',
    ],
    result: 'Participation. The project was presented at the final defence on 6 December 2026.',
    links: [
      { label: 'Play in browser', href: 'https://evgeniy1969lee-stack.github.io/Kernel/' },
      { label: 'GitHub', href: 'https://github.com/evgeniy1969lee-stack/Kernel' },
      { label: 'Presentation', href: 'https://canva.link/fo2ny8yamnmzskf' },
    ],
    file: '/certificates/christmas-hackathon-2026.pdf',
    dates: '4–6 Dec 2026',
    startDate: '2026-12-04',
    thumb: '/certificates/thumbs/christmas-hackathon-2026.webp',
  },
  {
    title: 'YouthEra Hackathon 2026',
    event: 'YouthEra Hackathon · Stay means choosing',
    year: 2026,
    role: 'Participant, developer',
    team: 'Kernel Team',
    case: 'Build a working product for one city outside Astana, Almaty and Shymkent that helps teenagers choose to stay, return or leave based on real local opportunities.',
    contribution: [
      'Built TAMYR for 9th-grade students in Karaganda: an Academy (12 tracks, 60 chapters, 268 tasks with SkillGraph & FSRS), Opportunity Compiler / Debugger, and a local tryout flow.',
      'Implemented the Web/PWA (Next.js) and Android (React/Vite/Capacitor) clients with shared core, RU/KZ localization, and a Node/PostgreSQL/Supabase backend with 15 FORCE RLS tables.',
      'Added a coordinator demand-aggregation and bipartite-matching optimizer (up to 8 candidate activities) with data-minimization rules for minors.',
      'Compiled the 11-page research and engineering dossier covering public migration data, 11 competitor benchmarks, VLOAR/OVG metrics, and pilot economics.',
    ],
    result:
      'Participation. Competed among 170 registered teams across Kazakhstan and submitted the working TAMYR prototype, repository, and presentation.',
    links: [
      { label: 'Live prototype', href: 'https://tamyr-youth.vercel.app/' },
      { label: 'GitHub', href: 'https://github.com/hackathon-kz/youthera-hackathon-2026-480-kernel-team' },
      { label: 'Presentation', href: 'https://canva.link/5ftssemh1l518n1' },
    ],
    file: '/certificates/youthera-2026.jpg',
    dates: '12–14 Dec 2026',
    startDate: '2026-12-12',
    thumb: '/certificates/thumbs/youthera-2026.webp',
  },
];

// The home page teaser. Keep it to two sentences.
// While this is empty, the home teaser is hidden and the About page shows the bio.
export const about = '';

// Extra blocks on the About page. Replace the placeholders.
export const aboutBlocks: { title: string; text: string }[] = [];

// "System status" page. The "last updated" date is set by the build (see app/now/page.tsx).
type NowBlock = {
  title: string;
  // Icons beside the heading.
  icons: IconName[];
  // The icon of an item is its bullet.
  items: { text: string; icon: IconName }[];
};

export const now: { status: string; blocks: NowBlock[]; books: { title: string; author: string }[] } = {
  status: 'online',
  blocks: [
    {
      title: 'Working on',
      icons: ['gear'],
      items: [
        { text: 'AI/ML model training and evaluation', icon: 'spark' },
        { text: 'Infrastructure: containers, deployment pipelines, edge hosting', icon: 'gear' },
        { text: 'System architecture: service boundaries, data flows and API design', icon: 'blueprint' },
      ],
    },
    {
      title: 'Learning',
      icons: ['chip'],
      items: [
        { text: 'GPU kernels with Triton', icon: 'chip' },
        { text: 'Model fine-tuning with TRL and PEFT', icon: 'spark' },
      ],
    },
    {
      title: 'Dabbling',
      icons: ['shield', 'board'],
      items: [
        { text: 'Cybersecurity: web security basics and secure defaults', icon: 'shield' },
        { text: 'Hardware: microcontrollers and sensors', icon: 'board' },
      ],
    },
  ],
  books: [
    { title: 'Awaken the Giant Within', author: 'Anthony Robbins' },
    { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman' },
  ],
};

// The /uses page. Each section has one object in the desk scene (components/DeskScene.tsx).
// "colour" fills the item's mark. All marks sit on a dark tile, so light colours are fine.
export type UsesItem = { id: string; label: string; detail: string; icon: UsesMark; colour: string };

export type UsesSectionId = 'hardware' | 'software' | 'services' | 'settings';

export const uses: Record<UsesSectionId, { title: string; items: UsesItem[] }> = {
  hardware: {
    title: 'Hardware',
    items: [
      { id: 'processor', label: 'Processor', detail: 'Intel Core i7-12700H, 2.30 GHz', icon: 'processor', colour: '#ff7aa8' },
      { id: 'ram', label: 'RAM', detail: '16 GB', icon: 'memory', colour: '#ffb3cf' },
      { id: 'gpu', label: 'GPU', detail: 'NVIDIA GeForce RTX 4050 Laptop GPU, 6 GB', icon: 'graphics', colour: '#ff4f86' },
      { id: 'integrated-gpu', label: 'Integrated GPU', detail: 'Intel Iris Xe Graphics', icon: 'integrated', colour: '#ff9bbd' },
      { id: 'storage', label: 'Storage', detail: '954 GB (397 GB used)', icon: 'storage', colour: '#ffc2d9' },
      { id: 'system', label: 'System', detail: 'Windows, 64-bit, x64', icon: 'system', colour: '#ff7aa8' },
    ],
  },
  software: {
    title: 'AI tools',
    items: [
      { id: 'antigravity', label: 'Antigravity', detail: '', icon: 'hover', colour: '#22b8f0' },
      { id: 'gemini', label: 'Gemini', detail: '', icon: 'twins', colour: '#a98bff' },
      { id: 'codex', label: 'Codex', detail: '', icon: 'braces', colour: '#19c3a0' },
      { id: 'claude', label: 'Claude', detail: 'Claude Code in the IDE terminal', icon: 'bubble', colour: '#e0825f' },
      { id: 'glm', label: 'GLM models', detail: 'Zhipu', icon: 'layers', colour: '#5b76ff' },
    ],
  },
  // The detail of a service is its group.
  services: {
    title: 'Services',
    items: [
      { id: 'vercel', label: 'Vercel', detail: 'Deploy', icon: 'globe', colour: '#e8e8ee' },
      { id: 'fly', label: 'Fly.io', detail: 'Deploy', icon: 'plane', colour: '#8b5cf6' },
      { id: 'supabase', label: 'Supabase', detail: 'Deploy', icon: 'database', colour: '#3ecf8e' },
      { id: 'heroku', label: 'Heroku', detail: 'Deploy', icon: 'blocks', colour: '#a883d4' },
      { id: 'oracle-cloud', label: 'Oracle Cloud', detail: 'VPS', icon: 'cloud', colour: '#f0554a' },
    ],
  },
  // Pending: the list is not ready yet, so the section shows an empty state.
  settings: { title: 'Settings', items: [] },
};

type TrackBase = {
  id: number;
  title: string;
  artist: string;
  year: number;
  coverLabel: string; // short text on the pixel cover
  durationSeconds: number | null; // for Spotify, used only if the player sends no playback events
};

export type Track = TrackBase &
  (
    | { kind: 'spotify'; spotifyTrackId: string }
    | { kind: 'file'; src: string }
  );

// The Top 5 of the /music page, in order. Each one gets its own orbit in the orbit player,
// computed from its position in this list (see lib/orbit.ts).
// A Spotify ID is the last part of a track link: open.spotify.com/track/<ID>
export const tracks: Track[] = [
  {
    id: 1,
    title: 'Retake - Slowed',
    artist: 'gabriawll',
    year: 2026,
    coverLabel: 'TOP 1',
    kind: 'spotify',
    spotifyTrackId: '6FaHSgZily4YpwrfTyEkX2',
    durationSeconds: null,
  },
  {
    id: 2,
    title: 'Stronger',
    artist: 'Kanye West',
    year: 2007,
    coverLabel: 'TOP 2',
    kind: 'spotify',
    spotifyTrackId: '1gudTcOiMosmCC6EKEzomI',
    durationSeconds: null,
  },
  {
    id: 3,
    title: 'Payback',
    artist: 'Emma',
    year: 2026,
    coverLabel: 'TOP 3',
    kind: 'spotify',
    spotifyTrackId: '4SEwD2jtJFWT0MWGXdDPuR',
    durationSeconds: null,
  },
  {
    id: 4,
    title: 'wgft (feat. Burna Boy)',
    artist: 'Gunna, Burna Boy',
    year: 2025,
    coverLabel: 'TOP 4',
    kind: 'spotify',
    spotifyTrackId: '0WsC4ETIXyiHDMXRaPMvKe',
    durationSeconds: null,
  },
  {
    id: 5,
    title: 'Loser',
    artist: 'Tame Impala',
    year: 2025,
    coverLabel: 'TOP 5',
    kind: 'spotify',
    spotifyTrackId: '7bxaFZ1O3cHkgLKMsdC3xR',
    durationSeconds: null,
  },
];

// Experiments on /lab. One with an "href" gets a "Try it" button. The others show "Coming soon".
export const lab: { title: string; description: string; href?: string }[] = [
  {
    title: 'Password check',
    description: 'See how strong a password is and how to improve it. Nothing leaves your browser.',
    href: '/lab/password',
  },
];

// The /events pages. Photos and the ticket are made by scripts/make-event-photos.mjs.
// A field that is not known yet stays out, and an empty list shows an empty state.
export type EventPhoto = {
  // A path under public/. Its "-pixel" file must sit beside it.
  src: string;
  // Describe only what the photo shows. If that is not known, leave it empty and mark it PENDING.
  alt: string;
  width: number;
  height: number;
};

export type EventEntry = {
  slug: string;
  title: string;
  date: string; // ISO, for example "2026-03-27"
  time?: string;
  duration?: string;
  location: string;
  role: string;
  speaker?: { name: string; role: string };
  admission?: string;
  ticket?: { status: string; image: string; alt: string; width: number; height: number };
  summary: string;
  highlights: string[];
  photos: EventPhoto[];
  // The sessions in order. "time" is a start time or a range. Empty hides the Programme section.
  program: { time: string; title: string }[];
  // One text block for each post. Empty hides the Posts section.
  posts: string[];
  // An original 16x16 mask in lib/pixelMasks.ts, drawn in the two colours. They sit on a dark tile.
  emblem: EventEmblem;
  colour: string;
  accent: string;
};

const eventPhoto = (slug: string, n: number, alt: string, width = 1600, height = 2133): EventPhoto => ({
  src: `/events/${slug}/photo-${n}.webp`,
  alt,
  width,
  height,
});

export const events: EventEntry[] = [
  {
    slug: 'digital-qazaqstan-2026',
    title: 'Digital Qazaqstan 2026',
    date: '2026-03-27',
    location: 'Qyzgaldaq Saraiy, Alatau Batyra St 101/1, Shymkent',
    role: 'Attendee',
    ticket: {
      status: 'Attended',
      image: '/events/digital-qazaqstan-2026/ticket.webp',
      alt: 'App ticket for Digital Qazaqstan 2026 at Qyzgaldaq Saraiy, Shymkent, on 27 March, marked as attended. Apart from the event and venue names, its text is in Russian.',
      width: 500,
      height: 246,
    },
    summary:
      'The 2026 flagship edition of the national technology forum took place in Shymkent under the theme “Industry 5.0: The Power of Interaction.” It was part of Kazakhstan’s 2026 Year of Digitalization and AI.',
    highlights: [
      '6,000+ attendees',
      '150+ speakers',
      '54 sessions',
      '11 memoranda signed',
      'Decentrathon 5.0 hackathon',
    ],
    photos: [
      eventPhoto(
        'digital-qazaqstan-2026',
        1,
        'Five people in armchairs on stage at a panel titled “Digital Nomads”, with speaker portraits on the screen above them.',
        1280,
        960,
      ),
      eventPhoto('digital-qazaqstan-2026', 2, 'A person crosses the stage under a large screen that reads “Keynote by Higgsfield”.'),
      eventPhoto('digital-qazaqstan-2026', 3, 'A crowded atrium seen from above, with a long row of demo stands and a Freedom Bank booth.'),
      eventPhoto('digital-qazaqstan-2026', 4, 'People gathered outside a white building near a registration area, under a clear blue sky.'),
    ],
    program: [
      { time: '16:00', title: 'Shymkent Heroes (panel)' },
      { time: '18:00', title: 'Digital Nomads (panel)' },
      { time: '19:00', title: 'Digital Qazaqstan Battle final' },
    ],
    posts: [
      `Attended Digital Qazaqstan 2026 in Shymkent on March 27. It was the first edition of the national technology forum, which grew out of Digital Almaty and now moves between regions each year. The theme was "Industry 5.0: The Power of Interaction," focused on how people and technology work together, with AI and data at the centre. The programme covered plenary and panel sessions, roundtables, an IT and startup exhibition, technology competitions, hackathons and the Digital Qazaqstan Awards.`,
      `Sessions I followed on the day: the Shymkent Heroes panel at 16:00, which looked at how local entrepreneurs and tech leaders scale a business from idea to growth and the role of the region in Kazakhstan's IT ecosystem; the Digital Nomads panel at 18:00, with representatives of large international technology companies on building an international IT career; and the Digital Qazaqstan Battle final at 19:00, where startups from across the country pitched for the national prize.`,
    ],
    emblem: 'network',
    colour: '#14b8a6',
    accent: '#3b9dff',
  },
  {
    slug: 'shymkent-ai-forum-2026',
    title: 'Shymkent AI Forum',
    date: '2026-11-17',
    time: '12:00',
    location: 'Körme Ortalygy Exhibition Center, Shymkent',
    role: 'Attendee',
    admission: 'Free',
    summary: 'A forum on artificial intelligence and technology that Shymkent Hub held for Digitalization Day.',
    highlights: [],
    photos: [
      eventPhoto('shymkent-ai-forum-2026', 5, 'Tomorrow School sticker set and brochure held in hand.'),
      eventPhoto('shymkent-ai-forum-2026', 6, 'Visitors among project stands in an exhibition hall with blue and beige curtains.'),
      eventPhoto('shymkent-ai-forum-2026', 7, 'Five people seated on the main stage under a screen that introduces a session on AI and machine learning.'),
    ],
    program: [
      { time: '12:00–13:00', title: 'Registration' },
      { time: '13:00–13:20', title: 'Opening' },
      { time: '13:20–14:00', title: 'Panel: Digital Shymkent — challenges and next steps' },
      { time: '14:10–14:40', title: 'Talk: Mukhtar Dzhakishev' },
      { time: '14:50–15:30', title: 'Panel: Startups in the AI era' },
      { time: '15:40–16:20', title: 'Panel: Why MedTech?' },
      { time: '16:30–17:10', title: 'Panel: AI & ML — what we will build tomorrow?' },
      { time: '17:20–18:20', title: 'MedTech Startup Battle' },
      { time: '18:20–18:35', title: 'Decentrathon awards' },
      { time: '18:35–18:50', title: 'MedTech Battle awards and closing' },
    ],
    posts: [
      `Attended the Shymkent AI Forum on November 17 at the Körme Ortalygy Exhibition Center. The forum was organised by Shymkent Hub for Digitalization Day and opened with registration at 12:00. The day included a panel on digital Shymkent and its next steps, a talk by Mukhtar Dzhakishev, panels on startups in the AI era, on MedTech, and on AI and ML, and the MedTech Startup Battle. It closed with the Decentrathon awards and the MedTech Battle winners' ceremony.`,
      `The AI and ML panel "What we will build tomorrow?" was one of the main sessions of the day, bringing together founders, engineers and educators to discuss what comes next in AI development. The forum combined panel discussions with competitions and awards, which made it a useful place to see the local AI and startup scene in one venue.`,
    ],
    emblem: 'robot',
    colour: '#8b5cf6',
    accent: '#f042c8',
  },
  {
    slug: 'startup-investment-meetup-2026',
    title: 'How to Attract Investment to Your Startup',
    date: '2026-06-05',
    time: '10:00',
    duration: '1.5 hours',
    location: 'Shymkent Hub, Sever 66/2',
    role: 'Attendee',
    speaker: { name: 'Marat Tolybay', role: 'Founder & CEO, Activat VC' },
    summary:
      'A meetup for founders about raising money: how investors judge a startup, what matters in a funding round, how to get a project ready to grow, and which mistakes founders often make.',
    highlights: [],
    photos: [], // PENDING
    program: [], // PENDING
    posts: [], // PENDING
    emblem: 'sprout',
    colour: '#2f6bff',
    accent: '#7ddcff',
  },
];
