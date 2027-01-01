# AGENTS.md: context for working on this portfolio

This file is the handoff for any AI coding agent (Codex, Claude Code, others). Read it fully before changing code.

## 1. What this project is

- Personal portfolio of Zhanzak Muhammed, Software Engineer and AI Engineer.
- Live site: https://zhanzak.space (redirects to https://www.zhanzak.space). Deployed on Vercel from the `main` branch.
- Repository: https://github.com/NivaroCodes/zhanzak-portfolio (owner GitHub: NivaroCodes).
- Local folder on the owner's Windows PC: `C:\Projects\zhanzak-portfolio`.
- The site is in English only. Do not add Russian or Kazakh text to the UI (the content is in English).
- Visual style: pixel art, pink and red palette, light and dark themes. Keep the retro terminal and pixel look consistent.

## 2. Stack and commands

- Next.js 15 (App Router), React 19, TypeScript, GSAP (with ScrollTrigger and `gsap.matchMedia`).
- Build tooling: `sharp` (dev dependency, used by image scripts), `simple-icons` (brand icons).
- There is no test suite yet. Verify changes with `npm run build` and by running `npm run dev` and checking the pages.

Commands:
- `npm install`
- `npm run dev`: local dev server on http://localhost:3000
- `npm run build`: runs `prebuild` first (fetches GitHub contributions), then `next build`
- `npm run start`: serves the production build

## 3. Repository layout

- `app/`: routes. `page.tsx` (home), `work`, `events`, `hall-of-fame`, `about`, `contact`, `lab`, `music`, `now`, `uses`, `not-found.tsx`, `layout.tsx`, `globals.css` (all styles), `opengraph-image.tsx`, `icon.svg`.
- `components/`: UI. Key ones:
  - `Hero.tsx`: home hero, intro animation with GSAP, idle bob and pointer tilt for the avatar.
  - `PixelAvatar.tsx`: the pixel avatar SVG (blink, eye gaze, breathing, hearts on click, glasses layer).
  - `AvatarBubble.tsx`: rotating speech bubble above the avatar.
  - `AvatarTerminal.tsx`: terminal panel that types lines beside the avatar. Five quick taps on touch devices toggle the glasses.
  - `Konami.tsx`: Konami code (keyboard) toggles the glasses and flashes an overlay.
  - `PageTransition.tsx`: the single controller for page transitions (exit, enter, lock, failsafe, prefetch on hover and focus). Keyed by pathname.
  - `CertificateCard.tsx`, `HallOfFame.tsx`: certificates and awards, with a pixel reveal of the artwork.
  - `ActivityGrid.tsx`: the 12-month commit log panel.
  - Other components: nav, command palette, music player, events, Uses desk, and so on.
- `lib/`: data and logic.
  - `content.ts`: all site content (profile, roles, socials, terminal lines, projects, events, certificates, achievements). Most content changes happen here.
  - `avatarMask.ts`: the pixel art of the avatar as a character grid (`G` hoodie, `S` skin, `E` eyes, `H` hair, `M` mouth, `P` pants). `COLORS` maps letters to colours.
  - `pixelMasks.ts`, `pixelIcon.tsx`: pixel icons (`SetIcon`).
  - `glasses.ts`: the glasses state (`setGlasses`, `toggleGlasses`) and the `has-glasses` class on `<html>`.
  - `commands.ts`: command palette commands, including `glasses`.
  - `githubStats.ts`: pure functions over `github-contributions.json` (used by the commit log panel).
  - `github-contributions.json`: generated file, do not edit by hand.
  - `spotifyController.ts`, `usePlayback.ts`, `orbit.ts`, `trails.ts`, `boot.ts`, `nav.ts`, `theme.ts`, `eventDate.ts`, `useRevealOnce.ts`, `passwordStrength.ts`, `covers.ts`: supporting logic.
- `scripts/`:
  - `fetch-github-contributions.mjs`: writes `lib/github-contributions.json` from the GitHub GraphQL API. Runs in `prebuild`. Needs `GITHUB_TOKEN`. Without a token it keeps the old file and does not fail the build. It never prints the token.
  - `make-cert-thumbs.mjs`: makes certificate thumbnails in `public/certificates/thumbs/`. It writes a normal `.webp` and a `-pixel.webp` (used for the pixel reveal). Crops are in pixels of a 1200 px wide render of the source. The PDF rendering uses Windows only (`rasterize-pdf.ps1`).
  - `make-event-photos.mjs`: makes WebP photos for `public/events/`.
- `public/`: static assets. `achievements/`, `certificates/` (PDF or PNG sources and `thumbs/`), `events/`, `music/`, `projects/`, `screenshots/` (README images).
- `.github/workflows/refresh-contributions.yml`: runs daily at 03:00 UTC and calls the Vercel deploy hook, so the commit log refreshes without a push.

## 4. Content rules

- Edit facts in `lib/content.ts`. Do not hard-code personal data inside components.
- Certificates: a PDF or image goes to `public/certificates/`. Use a URL-safe name (Latin letters, digits, hyphens), for example `christmas-hackathon-2026.pdf`. Add an entry to `certificates` in `content.ts` (title, event, year, role, team optional, case, contribution, result, links, file, dates, optional thumb). For a thumbnail, add a source to `SOURCES` in `scripts/make-cert-thumbs.mjs`, run the script on Windows, and set `thumb` to `/certificates/thumbs/<name>.webp`.
- Never publish personal identifiers that are on a certificate (certificate numbers, QR codes, signatures) in thumbnails. Thumbnails must show artwork only.
- Results are stated honestly. Do not claim awards that are not confirmed. Use "Participation" when no place is known.
- Photos of real people are not used on the site (owner decision). Use the owner's own photos, pixel art, or licensed images without people, with attribution when the license requires it.

## 5. Architecture notes that matter

- The site uses GSAP. Any motion must respect `prefers-reduced-motion`. CSS animations are wrapped in `@media (prefers-reduced-motion: no-preference)`. Interactions that only make sense with a mouse are guarded by `(hover: hover) and (pointer: fine)`.
- Touch devices get the glasses via five quick taps on the avatar, not via the Konami code.
- Theme colours are CSS variables in `app/globals.css` (`--bg`, `--surface`, `--accent`, `--accent-soft`, `--line`, `--fx-bg`, glasses variables). Dark theme overrides them. Use variables, not hard-coded colours, in new CSS.
- Fonts: Google Fonts are loaded in `app/layout.tsx` (JetBrains Mono, Pixelify Sans, Press Start 2P), exposed as `--font-body` and `--font-pixel`.
- Environment variables are read in:
  - `app/layout.tsx`: `NEXT_PUBLIC_SITE_URL` (use `https://www.zhanzak.space` in production)
  - `scripts/fetch-github-contributions.mjs`: `GITHUB_TOKEN` (Production only on Vercel)
- Do not add `.env` files to git. `.gitignore` already covers `.env*.local` and `.env`.

## 6. Deployment and infrastructure

- Vercel: project connected to GitHub. Production deploys from `main` automatically on push. Environment variables: `NEXT_PUBLIC_SITE_URL`, `GITHUB_TOKEN`.
- Domain: `zhanzak.space` (apex) redirects to `www.zhanzak.space`. DNS is at Namecheap: `A @ -> 216.198.79.1` and `CNAME www -> 8f1a3f767452cd3d.vercel-dns-017.com`. Old parking and URL redirect records were removed.
- GitHub Actions secret `VERCEL_DEPLOY_HOOK` holds the Vercel Deploy Hook URL. Treat it as a secret. Never print it or commit it.
- Git identity and push: the owner pushes from his own PC. Sandboxed agents may not be able to push (GitHub returns 403 there). Do not try to work around that.

## 7. How to add a feature safely

1. Read the relevant component and its CSS before editing. Search with `grep -rn` for existing classes and variables.
2. Keep changes small and in the existing style (pixel look, theme variables, GSAP patterns already used in the file).
3. Put content in `lib/content.ts` when it is data. Keep logic in `lib/` or a component, not in `app/` pages where avoidable.
4. Respect reduced motion and touch. Check that the feature works on a narrow phone width and with `prefers-reduced-motion`.
5. Run `npm run build`. It must pass. Then run `npm run dev` and check the home page, the page you changed, and the mobile layout.
6. Do not change `package.json` dependencies without a reason. Do not add a new animation library: GSAP is the standard here.
7. Commit only the files you changed. Never commit `.venv/`, `framevideo/`, `.idea/`, `node_modules/`, `.next/`, `next-env.d.ts`, `.vercel/`, or any `.env` file.
8. Use commit messages in the imperative, for example "Add Christmas Hackathon certificate cover". Keep one topic per commit.
9. Never force-push to `main`. If `git push` is rejected, run `git pull --rebase` first and resolve conflicts. Ask the owner before overwriting remote changes.

## 8. Things to avoid

- Do not put secrets, tokens or personal identifiers in code, in commits, or in logs.
- Do not commit generated images or PDFs that the owner did not ask for.
- Do not put photos of real people on the site, even if they are public figures.
- Do not hard-code dates for the owner's events in components when they belong in `content.ts`.
- Do not delete or rewrite git history unless the owner asks for it.

## 9. Open items (as of 2026-12-12)

- README images: `public/screenshots/uses.png`, `public/screenshots/hall-of-fame.png`, and `public/screenshots/mobile-hero.png` are referenced in `README.md` but do not exist yet. Either add them or remove those blocks.
- Carousel for the home hero (`HeroCarousel` with a pixel dissolve transition and a `PixelSlide` second slide): designed but not added to the repo yet.
- Vercel production variable `NEXT_PUBLIC_SITE_URL` should be `https://www.zhanzak.space`. Confirm it is set.
- Security: a GitHub token was pasted in a chat earlier. Rotate it and use a new one for `GITHUB_TOKEN` on Vercel. Revoke the old token.
- Old git history with `.idea/` was rewritten once. Scratch copies with the old history may exist outside the repo. Do not reuse them.
- `framevideo/` is an untracked local folder. Leave it alone.
