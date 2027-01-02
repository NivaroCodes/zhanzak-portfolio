import { PixelIcon } from '../lib/pixelIcon';
import { PROJECT_BLUE, PROJECT_MIRROR, PROJECT_ROAD, PROJECT_TAMYR } from '../lib/pixelMasks';
import { projects } from '../lib/content';
import { ProjectCover } from './ProjectCover';

// "color" fills the "#" cells. "colors" fills the other letters of a mask.
type Icon = { mask: string[]; color: string; colors?: Record<string, string> };

const ICONS: Record<string, Icon> = {
  // The brand blue of Blue. Do not use it for anything else.
  blue: { mask: PROJECT_BLUE, color: '#2563eb' },
  'roadvision-ai': {
    mask: PROJECT_ROAD,
    color: 'var(--accent)',
    colors: { a: 'var(--accent)', w: '#ffffff' },
  },
  // The glass stays pale pink in both themes (--accent-soft is dark in the dark theme).
  mirror: { mask: PROJECT_MIRROR, color: 'var(--accent)', colors: { p: '#ffc2d9', w: '#ffffff' } },
  tamyr: { mask: PROJECT_TAMYR, color: '#4f46e5', colors: { b: '#60a5fa', w: '#e0e7ff' } },
};

export const hasProjectIcon = (slug: string) => Object.keys(ICONS).includes(slug);

// The 3px borders and the 2px page edge of the card.
const FRAME = 8;

// "size" is the outer width and height of the card. A project without an icon shows its cover instead.
// The card title names the project, so the icon is decorative.
export function ProjectIcon({ slug, size = 56 }: { slug: string; size?: number }) {
  if (!hasProjectIcon(slug)) {
    const project = projects.find((p) => p.slug === slug);
    return project ? <ProjectCover project={project} /> : null;
  }

  const { mask, color, colors } = ICONS[slug];
  // A whole number of CSS pixels for each mask pixel keeps the edges crisp: 48px at 56, 64px at 72.
  const art = Math.floor((size - FRAME) / 16) * 16;

  return (
    <span className="project-icon" style={{ width: size, height: size, color }} aria-hidden="true">
      <PixelIcon mask={mask} size={art} colors={colors} />
    </span>
  );
}
