import type { MetadataRoute } from 'next';
import { events, projects } from '../lib/content';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.zhanzak.space';

// Lists every public page. Project and event pages come from lib/content.ts, so new entries show up here automatically.
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ['', '/work', '/events', '/hall-of-fame', '/about', '/contact', '/now', '/uses', '/music', '/lab'];
  return [
    ...staticPaths.map((path) => ({ url: `${SITE}${path}`, lastModified: new Date() })),
    ...projects.map((project) => ({ url: `${SITE}/work/${project.slug}`, lastModified: new Date() })),
    ...events.map((event) => ({ url: `${SITE}/events/${event.slug}`, lastModified: new Date() })),
  ];
}
