'use client';

import { useEffect, useState } from 'react';
import { COLORS, buildCells } from '../lib/avatarMask';

// A generic pixel-art young developer: hoodie, messy hair, grin, sneakers-free pants.
// The pixel art itself is in lib/avatarMask.ts.
const CELLS = buildCells();

// Pixel glasses for the Konami code easter egg: [x, y, width, height, color].
// CSS hides them until <html> gets the "has-glasses" class. The colours follow the theme.
const GLASSES: [number, number, number, number, string][] = [
  [3, 5.75, 10, 0.5, 'var(--glasses-frame)'], // top bar and temples
  [4, 6, 3, 1.5, 'var(--glasses-frame)'], // left frame
  [9, 6, 3, 1.5, 'var(--glasses-frame)'], // right frame
  [4.25, 6.25, 2.5, 1, 'var(--fx-bg)'], // left lens
  [9.25, 6.25, 2.5, 1, 'var(--fx-bg)'], // right lens
  [4.5, 6.5, 0.5, 0.25, 'var(--glasses-glint)'], // glints
  [5, 6.75, 0.5, 0.25, 'var(--glasses-glint)'],
  [9.5, 6.5, 0.5, 0.25, 'var(--glasses-glint)'],
  [10, 6.75, 0.5, 0.25, 'var(--glasses-glint)'],
];

// Closes the eyes for 0.1 s every 3 to 6 seconds, unless reduced motion is requested.
function useBlink() {
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;

    const schedule = () => {
      timer = window.setTimeout(() => {
        setClosed(true);
        timer = window.setTimeout(() => {
          setClosed(false);
          schedule();
        }, 100);
      }, 3000 + Math.random() * 3000);
    };
    const restart = () => {
      window.clearTimeout(timer);
      setClosed(false);
      if (!query.matches) schedule();
    };

    restart();
    query.addEventListener('change', restart);
    return () => {
      window.clearTimeout(timer);
      query.removeEventListener('change', restart);
    };
  }, []);

  return closed;
}

export function PixelAvatar({ size = 300 }: { size?: number }) {
  const blinking = useBlink();

  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role="img"
      aria-label="Pixel-art developer avatar"
      style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
    >
      {CELLS.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width={1}
          height={1}
          fill={blinking && cell.c === COLORS.E ? COLORS.S : cell.c}
        />
      ))}
      {blinking
        ? CELLS.filter((cell) => cell.c === COLORS.E).map((cell) => (
            <rect
              key={`lid-${cell.x}`}
              className="avatar-lid"
              x={cell.x}
              y={cell.y + 0.5}
              width={1}
              height={0.25}
              fill={COLORS.E}
            />
          ))
        : null}
      <g className="avatar-glasses">
        {GLASSES.map(([x, y, w, h, fill], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} style={{ fill }} />
        ))}
      </g>
    </svg>
  );
}
