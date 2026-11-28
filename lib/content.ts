// All editable copy lives here. Replace placeholders as you add real content.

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
  { key: 'instagram', label: 'Instagram', handle: '@nivaro_codes', href: 'https://instagram.com/nivaro_codes' },
  { key: 'telegram', label: 'Telegram', handle: '@software_scientist', href: 'https://t.me/software_scientist' },
  { key: 'github', label: 'GitHub', handle: 'NivaroCodes', href: 'https://github.com/NivaroCodes' },
  { key: 'x', label: 'X', handle: '@NivaroCodes', href: 'https://x.com/NivaroCodes' },
];

// Text for the terminal panel on the avatar. Replace the placeholders with your own data.
export const terminal = {
  stack: '[Placeholder] Your list of technologies',
  status: '[Placeholder] What you are doing right now',
};

export const navItems = [
  { label: 'Work', href: '/work' },
  { label: 'Now', href: '/now' },
  { label: 'About', href: '/about' },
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

export const marqueeItems = ['Software Engineer', 'AI Engineer', 'Portfolio', 'Projects coming soon'];

export type Stack = 'AI' | 'Web' | 'Security';

export const stacks: Stack[] = ['AI', 'Web', 'Security'];

export type Project = {
  slug: string;
  title: string;
  tag: string;
  stack: Stack[];
  // A path in public/projects/, for example "/projects/blue.png". Empty shows a pixel tile.
  coverImage?: string;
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
  // A path in public/certificates/. Empty shows a pixel certificate icon.
  badgeImage?: string;
  // The event dates as shown on the certificate, for example "30–31 Oct 2026".
  dates?: string;
  // The 640px artwork made by scripts/make-cert-thumbs.mjs. Its "-pixel" file must sit beside it.
  thumb?: string;
};

export const certificates: Certificate[] = [
  {
    title: 'Decentrathon 6.0, AI Engineering track',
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
    thumb: '/certificates/thumbs/decentrathon-6.webp',
  },
  {
    title: 'Genesis Hackathon 2026, ArtTech track',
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
    thumb: '/certificates/thumbs/genesis-2026.webp',
  },
  {
    title: 'NASA Space Apps Challenge 2026',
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
    thumb: '/certificates/thumbs/nasa-space-apps-2026.webp',
  },
];

// The home page teaser. Keep it to two sentences.
export const about =
  '[Placeholder] One sentence about who you are and what you work on. [Placeholder] One sentence about what you are interested in.';

// Extra blocks on the About page. Replace the placeholders.
export const aboutBlocks = [
  { title: 'Background', text: '[Placeholder] Where you come from: studies, work and how you started.' },
  { title: 'Interests', text: '[Placeholder] The topics and problems you care about.' },
  { title: 'Beyond code', text: '[Placeholder] What you do when you are not writing code.' },
];

// "System status" page. Replace the placeholders.
// Change "lastUpdated" by hand whenever you edit the lists (for example '2026-01-31').
export const now = {
  status: 'online',
  lastUpdated: '[Placeholder] YYYY-MM-DD',
  blocks: [
    { title: 'Working on', items: ['[Placeholder] What you are building right now', '[Placeholder] A second task'] },
    { title: 'Learning', items: ['[Placeholder] What you are studying right now', '[Placeholder] A second topic'] },
    { title: 'Reading', items: ['[Placeholder] A book on your list', '[Placeholder] A paper or article'] },
  ],
};

export const uses = [
  { group: 'Hardware', items: ['[Placeholder] Laptop', '[Placeholder] Monitor'] },
  { group: 'Software', items: ['[Placeholder] Browser', '[Placeholder] Notes app'] },
  { group: 'Editor', items: ['[Placeholder] Editor', '[Placeholder] Theme and plugins'] },
  { group: 'Terminal', items: ['[Placeholder] Shell', '[Placeholder] CLI tools'] },
];

type TrackBase = {
  id: number;
  title: string;
  artist: string;
  year: number;
  coverLabel: string; // short text on the pixel cover
  durationSeconds: number | null; // not used for Spotify: the player reports when a track ends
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
  { title: 'Experiment 02', description: '[Placeholder] A short description of the experiment.' },
  { title: 'Experiment 03', description: '[Placeholder] A short description of the experiment.' },
];
