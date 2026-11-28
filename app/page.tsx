import type { Metadata } from 'next';
import Link from 'next/link';
import { ActivityGrid } from '../components/ActivityGrid';
import { Badge } from '../components/Badge';
import { Hero } from '../components/Hero';
import { PixelTitle } from '../components/PixelTitle';
import { ProjectCard } from '../components/ProjectCard';
import { ScrollReveal } from '../components/ScrollReveal';
import { about, achievements, marqueeItems, projects } from '../lib/content';
import contributions from '../lib/github-contributions.json';

export const metadata: Metadata = {
  title: 'Zhanzak Muhammed — Software & AI Engineer',
};

export default function HomePage() {
  const topAward = achievements[0];

  return (
    <>
      <Hero />

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, i) => (
            <span key={i}>{item} ✦</span>
          ))}
        </div>
      </div>

      <section className="block">
        <div className="container">
          <PixelTitle parts={[{ text: 'About ' }, { text: 'me', accent: true }]} />
          <p className="about" data-reveal>
            {about}
          </p>
          <div className="teaser-actions">
            <Link className="btn" href="/about">
              Read more<span className="sr-only"> about me</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <PixelTitle parts={[{ text: 'Selected ' }, { text: 'work', accent: true }]} />
          <div className="work-row">
            {projects.slice(0, 3).map((p) => (
              <ProjectCard project={p} headingLevel="h3" reveal key={p.slug} />
            ))}
          </div>
          <div className="teaser-actions">
            <Link className="btn" href="/work">
              All projects
            </Link>
          </div>
        </div>
      </section>

      <ActivityGrid data={contributions} />

      <section className="block">
        <div className="container">
          <PixelTitle parts={[{ text: 'Hall of ' }, { text: 'Fame', accent: true }]} />
          {topAward ? (
            <ol className="ach-list" data-reveal>
              <li className="ach-row">
                <span className="ach-place pixel">{topAward.place}</span>
                <div className="ach-main">
                  <div>
                    <h3 className="ach-title">{topAward.title}</h3>
                    <p className="ach-detail">{topAward.detail}</p>
                  </div>
                  <Badge kind="medal" image={topAward.logoImage} />
                </div>
              </li>
            </ol>
          ) : null}
          <div className="teaser-actions">
            <Link className="btn" href="/hall-of-fame">
              See awards and certificates
            </Link>
          </div>
        </div>
      </section>

      <ScrollReveal />
    </>
  );
}
