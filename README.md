# Zhanzak Muhammed — Portfolio

Live site: [zhanzak.space](https://zhanzak.space) (redirects to [www.zhanzak.space](https://www.zhanzak.space))

Personal portfolio of a software and AI engineer. Pixel-art interface, GSAP animations, and live data from GitHub.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3-88CE02)
![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?logo=vercel)

## Screenshot

![Hero section of the portfolio](public/screenshots/hero.png)

## Features

- Pixel-art interface with a pink/red palette, with light and dark themes
- GSAP scroll and intro animations, with a reduced-motion mode
- Command palette (Ctrl+K or /) and terminal commands
- Live GitHub contribution grid, fetched from the GitHub GraphQL API
- Spotify embed player and a custom orbit player
- Events and Hall of Fame sections with photos, tickets and certificates
- Layouts for phones, tablets and desktops
- Page transitions driven by one controller

## Tech stack

- Next.js 15 (App Router) and React 19
- TypeScript
- GSAP with ScrollTrigger
- Press Start 2P, Pixelify Sans and JetBrains Mono fonts
- sharp for image processing, simple-icons for brand icons

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL used in page metadata and the social preview. |
| `GITHUB_TOKEN` | No | Read-only GitHub token for `scripts/fetch-github-contributions.mjs`. Without it the contribution grid uses the saved data. Never commit it. |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Next.js dev server on port 3000. |
| `npm run build` | Builds the production site. Runs `prebuild` first. |
| `npm run start` | Serves the production build. |
| `prebuild` (runs before `build`) | Runs `scripts/fetch-github-contributions.mjs` and updates `lib/github-contributions.json`. |

Helper scripts run by hand:

| Command | What it does |
| --- | --- |
| `node scripts/make-event-photos.mjs [folder]` | Creates WebP photos and the ticket image in `public/events/` from originals kept outside the repo. |
| `node scripts/make-cert-thumbs.mjs` | Creates certificate thumbnails in `public/certificates/thumbs/`. |

## Project structure

- `app/` — pages and layouts (home, work, about, now, events, uses, lab, music, hall of fame, contact)
- `components/` — UI components, animations and the pixel-art elements
- `lib/` — site content, commands, GitHub data, Spotify controller and helpers
- `scripts/` — data and asset scripts
- `public/` — images, certificates, event photos, music covers and screenshots

## Editing content

All text, projects, certificates and events live in `lib/content.ts`.

Other places to edit:
- `components/PixelAvatar.tsx` — the pixel character.
- `components/Hero.tsx` — hero intro animation and pointer tilt.
- `components/ScrollReveal.tsx` — scroll-reveal animation.
- `app/globals.css` — colors (`--bg`, `--accent`, `--ink`) and layout.

## Deployment

The site is deployed on Vercel from the `main` branch.

- Domain: `zhanzak.space`. The apex domain redirects to `www.zhanzak.space`.
- DNS is managed at Namecheap, with records pointing to Vercel.
- In production, set `NEXT_PUBLIC_SITE_URL` to `https://www.zhanzak.space`.
