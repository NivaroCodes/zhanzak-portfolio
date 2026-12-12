import type { Metadata } from 'next';
import { BootScreen } from '../components/BootScreen';
import { CommandPalette } from '../components/CommandPalette';
import { CursorEffects } from '../components/CursorEffects';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { Konami } from '../components/Konami';
import { PageTransition, TransitionProvider } from '../components/PageTransition';
import { ScrollEffects } from '../components/ScrollEffects';
import { TabBar } from '../components/TabBar';
import { profile } from '../lib/content';
import './globals.css';

// Fonts are loaded from Google Fonts in the browser, so the build does not need network access.
// Press Start 2P: pixel headings and nav. Pixelify Sans: body text (Latin + Cyrillic). JetBrains Mono: terminal text.
// Google Fonts picks the Latin or Cyrillic files by itself (unicode-range).
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Pixelify+Sans:wght@400..700&family=Press+Start+2P&display=swap';

// Runs before the page paints, so a saved dark theme never flashes light first.
const THEME_SCRIPT =
  "try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;}catch(e){}";

// Shows the boot screen on the first visit of a session. The timeout is a fallback,
// so the screen cannot get stuck if the app scripts fail to load.
const BOOT_SCRIPT =
  "try{if(!sessionStorage.getItem('booted')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.dataset.boot='pending';setTimeout(function(){if(d.dataset.boot){delete d.dataset.boot;dispatchEvent(new Event('boot:done'))}},8000)}}catch(e){}";

// Structured data for search engines: who the site is about.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.zhanzak.space';
const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: SITE_URL,
  jobTitle: profile.roles,
  sameAs: [profile.linkedin, 'https://github.com/NivaroCodes'],
};

export const metadata: Metadata = {
  // Social preview links need the full address of the site. Set NEXT_PUBLIC_SITE_URL, with "https://".
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com'),
  title: 'Zhanzak Muhammed — Software & AI Engineer',
  description: 'Portfolio of Zhanzak Muhammed, Software Engineer and AI Engineer.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The inline scripts add data attributes to <html> before React hydrates it.
    // data-scroll-behavior lets Next.js turn smooth scrolling off during route changes.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS_HREF} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <TransitionProvider>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Header />
          <main id="main">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
          <TabBar />
          <ScrollEffects />
          <CursorEffects />
          <Konami />
          <CommandPalette />
          <BootScreen />
        </TransitionProvider>
      </body>
    </html>
  );
}
