import Image from 'next/image';
import type { Project } from '../lib/content';

const ACCENTS = ['#e8285f', '#ff4f86', '#ffc2d9'];

// FNV-1a: a small hash. The same slug always gives the same number, on the server and in the browser.
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

// A small seeded random generator (mulberry32).
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The left 8 columns are random and the right 8 mirror them, so the tile looks like a sprite.
function pattern(slug: string) {
  const h = hash(slug);
  const random = seeded(h);
  const cells: boolean[][] = Array.from({ length: 16 }, () => Array<boolean>(16).fill(false));
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 8; x++) {
      const on = random() < 0.5;
      cells[y][x] = on;
      cells[y][15 - x] = on;
    }
  }
  return { cells, accent: ACCENTS[h % ACCENTS.length] };
}

export function PixelTile({ slug, title }: { slug: string; title: string }) {
  const { cells, accent } = pattern(slug);
  return (
    <>
      <svg
        className="cover-pattern"
        viewBox="0 0 16 16"
        preserveAspectRatio="xMidYMid meet"
        shapeRendering="crispEdges"
        focusable="false"
      >
        {cells.flatMap((row, y) =>
          row.flatMap((on, x) => (on ? [<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={accent} />] : [])),
        )}
      </svg>
      <span className="cover-initials">{title.slice(0, 2).toUpperCase()}</span>
    </>
  );
}

// The cover of a project: its image when coverImage is set, otherwise a pixel tile made from the slug.
// It sits above the text of the card, so it is decorative (aria-hidden).
export function ProjectCover({ project, className = '' }: { project: Project; className?: string }) {
  return (
    <div className={`project-cover ${className}`.trim()} aria-hidden="true">
      {project.coverImage ? (
        <Image src={project.coverImage} alt="" fill sizes="(min-width: 1024px) 340px, 92vw" />
      ) : (
        <PixelTile slug={project.slug} title={project.title} />
      )}
    </div>
  );
}
