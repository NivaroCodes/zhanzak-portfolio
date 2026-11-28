import type { CSSProperties, ReactNode } from 'react';
import { uses, type UsesItem, type UsesSectionId } from '../lib/content';
import { PixelIcon } from '../lib/pixelIcon';
import { USES_MASKS } from '../lib/pixelMasks';
import { TiltCard } from './TiltCard';

// The top-down desk of /uses. All art is rectangles on one pixel grid of 160 x 150 units.
const SCENE = { width: 160, height: 150 };
const SLICE = 4; // units in one column of the build

// x, y, width, height, colour
type Rect = [number, number, number, number, string];

const DARK = '#1d0f19';
const BODY = '#4a2338';
const EDGE = '#ffb3cf';
const PINK = '#ff4f86';
const SCREEN = '#12080f';
const WHITE = '#ffffff';
// For thin parts that lie straight on the desk: it contrasts with the surface in both themes.
const LINE = 'var(--line)';
const PAPER = '#ffe4ef';

// A filled box with a 1-unit edge.
const box = (x: number, y: number, w: number, h: number, fill: string, edge = EDGE): Rect[] => [
  [x, y, w, h, edge],
  [x + 1, y + 1, w - 2, h - 2, fill],
];

const repeat = (count: number, make: (i: number) => Rect): Rect[] => Array.from({ length: count }, (_, i) => make(i));

// Cuts the rectangles into vertical slices. CSS shows the slices one after the other, from left to right.
function PixelArt({ rects, width, height }: { rects: Rect[]; width: number; height: number }) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {Array.from({ length: Math.ceil(width / SLICE) }, (_, col) => {
        const from = col * SLICE;
        return (
          <g className="px-col" style={{ '--col': col } as CSSProperties} key={col}>
            {rects.map(([x, y, w, h, fill], i) => {
              const left = Math.max(x, from);
              const right = Math.min(x + w, from + SLICE);
              return right > left ? <rect key={i} x={left} y={y} width={right - left} height={h} fill={fill} /> : null;
            })}
          </g>
        );
      })}
    </svg>
  );
}

// The laptop, the main object: its screen is a terminal, with the keyboard and the touchpad below.
const LAPTOP: Rect[] = [
  ...box(6, 0, 74, 40, BODY),
  [9, 3, 68, 34, SCREEN],
  [14, 40, 10, 2, EDGE],
  [62, 40, 10, 2, EDGE],
  ...box(0, 42, 86, 38, BODY),
  ...[0, 1, 2, 3].flatMap((row) => repeat(13, (i) => [5 + i * 6, 46 + row * 5, 4, 3, row === 3 ? PINK : PAPER])),
  [23, 61, 40, 3, PAPER],
  ...box(29, 67, 28, 10, DARK),
];

// The monitor shows the marks of the AI tools.
const MONITOR: Rect[] = [
  ...box(0, 0, 80, 44, BODY),
  [3, 3, 74, 38, SCREEN],
  [34, 44, 12, 5, BODY],
  ...box(24, 48, 32, 5, BODY),
  [70, 42, 3, 1, PINK],
];

// The server rack at the edge: four units for deploys, then a gap and one unit for the VPS.
const SLOT_TOPS = [7, 31, 55, 79, 113];
const RACK: Rect[] = [
  ...box(0, 0, 32, 138, BODY),
  ...SLOT_TOPS.flatMap((top): Rect[] => [
    ...box(3, top, 26, 20, DARK),
    [22, top + 6, 3, 3, PINK],
    [22, top + 11, 3, 3, PAPER],
  ]),
  ...repeat(6, (i) => [5 + i * 4, 105, 2, 2, EDGE]),
];

// The desk lamp (from above) and the notes board. The notes are blank until there are settings.
const SETTINGS: Rect[] = [
  // Shade
  [8, 8, 10, 1, LINE],
  [5, 9, 16, 2, LINE],
  [3, 11, 20, 14, LINE],
  [5, 25, 16, 2, LINE],
  [8, 27, 10, 1, LINE],
  [8, 10, 10, 16, PINK],
  [5, 13, 16, 10, PINK],
  [9, 14, 8, 8, PAPER],
  [11, 16, 4, 4, WHITE],
  // Arm and foot
  [12, 28, 2, 24, LINE],
  ...box(5, 52, 16, 9, BODY, LINE),
  // Board
  ...box(0, 74, 26, 64, BODY),
  ...box(4, 80, 18, 15, PAPER, DARK),
  ...box(4, 99, 18, 15, '#ffc2d9', DARK),
  ...box(4, 118, 18, 15, PAPER, DARK),
  [12, 78, 3, 3, PINK],
  [12, 97, 3, 3, PINK],
  [12, 116, 3, 3, PINK],
];

const SURFACE: Rect[] = [
  ...box(0, 0, SCENE.width, SCENE.height, 'var(--accent-soft)', 'var(--line)'),
  // Wood grain
  ...repeat(7, (i) => [4 + ((i * 53) % 120), 12 + i * 20, 22, 1, 'var(--accent)']),
];

// Places a part over the art, in the units of that art.
function Part({
  at: [x, y, w, h],
  of: [width, height],
  col,
  className = '',
  children,
}: {
  at: [number, number, number, number?];
  of: [number, number];
  col?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`desk-part ${col ? 'px-col' : ''} ${className}`}
      style={
        {
          left: `${(x / width) * 100}%`,
          top: `${(y / height) * 100}%`,
          width: `${(w / width) * 100}%`,
          height: h ? `${(h / height) * 100}%` : undefined,
          '--col': Math.floor(x / SLICE),
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

const Mark = ({ item }: { item: UsesItem }) => (
  <PixelIcon mask={USES_MASKS[item.icon]} colors={{ '#': item.colour, w: WHITE }} size={16} />
);

type DeskObject = {
  id: UsesSectionId;
  // The place and size on the desk, in pixel units.
  at: [number, number, number, number];
  // The start column of the build in the mobile strip, where the objects stand in a row.
  stripOrigin: number;
  art: ReactNode;
};

const MONITOR_MARKS: [number, number][] = [
  [11, 7],
  [33, 7],
  [55, 7],
  [22, 24],
  [44, 24],
];

const OBJECTS: DeskObject[] = [
  {
    id: 'hardware',
    at: [35, 66, 86, 80],
    stripOrigin: 0,
    art: (
      <>
        <PixelArt rects={LAPTOP} width={86} height={80} />
        <Part at={[12, 5, 62, 31]} of={[86, 80]} col className="desk-terminal">
          {uses.software.items.map((item) => (
            <span key={item.id}>
              <b style={{ color: item.colour }}>&gt;</b> {item.label}
            </span>
          ))}
        </Part>
      </>
    ),
  },
  {
    id: 'software',
    at: [38, 5, 80, 53],
    stripOrigin: 22,
    art: (
      <>
        <PixelArt rects={MONITOR} width={80} height={53} />
        {uses.software.items.map((item, i) => (
          <Part at={[...(MONITOR_MARKS[i] ?? [0, 0]), 14]} of={[80, 53]} col key={item.id}>
            <Mark item={item} />
          </Part>
        ))}
      </>
    ),
  },
  {
    id: 'services',
    at: [124, 6, 32, 138],
    stripOrigin: 42,
    art: (
      <>
        <PixelArt rects={RACK} width={32} height={138} />
        {uses.services.items.map((item, i) => (
          <Part at={[6, (SLOT_TOPS[i] ?? 0) + 3, 14]} of={[32, 138]} col key={item.id}>
            <Mark item={item} />
          </Part>
        ))}
      </>
    ),
  },
  {
    id: 'settings',
    at: [4, 6, 26, 138],
    stripOrigin: 50,
    art: (
      <>
        <span className="desk-glow" />
        <PixelArt rects={SETTINGS} width={26} height={138} />
      </>
    ),
  },
];

// Each object is a link to its section. "captions" name the objects in the mobile strip and for screen readers.
export function DeskObjects({
  captions,
  active,
}: {
  captions: Record<UsesSectionId, string>;
  active: UsesSectionId;
}) {
  return (
    <>
      <div className="desk-surface" style={{ '--origin': 0, '--strip-origin': 0 } as CSSProperties}>
        <PixelArt rects={SURFACE} width={SCENE.width} height={SCENE.height} />
      </div>
      {OBJECTS.map(({ id, at: [x, y, w], stripOrigin, art }, order) => (
        <a
          className={`desk-object desk-object--${id}${id === active ? ' is-active' : ''}`}
          href={`#uses-${id}`}
          aria-label={`Go to ${captions[id]}`}
          style={
            {
              '--left': `${(x / SCENE.width) * 100}%`,
              '--top': `${(y / SCENE.height) * 100}%`,
              '--width': `${(w / SCENE.width) * 100}%`,
              '--origin': x / SLICE,
              '--strip-origin': stripOrigin,
              '--order': order,
            } as CSSProperties
          }
          key={id}
        >
          {/* One layer for each motion: the intro hop, the active lift, then the hover tilt. */}
          <div className="desk-hop">
            <div className="desk-lift">
              <TiltCard className="desk-tilt" maxTilt={6} lift={6} media="(min-width: 640px)">
                <div className="desk-art" aria-hidden="true">
                  {art}
                </div>
              </TiltCard>
            </div>
          </div>
          <span className="desk-caption" aria-hidden="true">
            {captions[id]}
          </span>
        </a>
      ))}
    </>
  );
}
