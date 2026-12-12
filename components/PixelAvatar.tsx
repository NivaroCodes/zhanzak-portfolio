'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { COLORS, buildCells } from '../lib/avatarMask';

// A generic pixel-art young developer: hoodie, messy hair, grin, sneakers-free pants.
// The pixel art itself is in lib/avatarMask.ts.
const CELLS = buildCells();
const EYE_CELLS = CELLS.filter((cell) => cell.c === COLORS.E);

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

// A 5 by 4 pixel heart, shown when the avatar is clicked.
const HEART = [
  [1, 0], [3, 0],
  [0, 1], [1, 1], [2, 1], [3, 1], [4, 1],
  [1, 2], [2, 2], [3, 2],
  [2, 3],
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

// The eyes move one pixel towards the pointer, on fine pointers only and without reduced motion.
function useGaze(ref: RefObject<SVGSVGElement | null>) {
  const [dx, setDx] = useState<-1 | 0 | 1>(0);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduce.matches) return;

    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const offset = e.clientX - (box.left + box.width / 2);
      const dead = box.width * 0.06;
      setDx(offset < -dead ? -1 : offset > dead ? 1 : 0);
    };
    const onLeave = () => setDx(0);

    window.addEventListener('pointermove', onMove);
    document.documentElement.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, [ref]);

  return dx;
}

export function PixelAvatar({ size = 300 }: { size?: number }) {
  const blinking = useBlink();
  const svgRef = useRef<SVGSVGElement>(null);
  const gaze = useGaze(svgRef);
  const [hearts, setHearts] = useState<number[]>([]);
  const eyesMoved = !blinking && gaze !== 0;

  function burst() {
    const id = Date.now() + Math.random();
    setHearts((list) => [...list, id]);
    window.setTimeout(() => setHearts((list) => list.filter((x) => x !== id)), 900);
  }

  return (
    <>
      <svg
        ref={svgRef}
        className="pixel-avatar"
        viewBox="0 0 16 16"
        width={size}
        height={size}
        shapeRendering="crispEdges"
        role="img"
        aria-label="Pixel-art developer avatar"
        onClick={burst}
        style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
      >
        {CELLS.map((cell) => {
          // Eyes are painted over with skin while they blink or move, then redrawn below.
          const hidden = cell.c === COLORS.E && (blinking || eyesMoved);
          return (
            <rect
              key={`${cell.x}-${cell.y}`}
              x={cell.x}
              y={cell.y}
              width={1}
              height={1}
              fill={hidden ? COLORS.S : cell.c}
            />
          );
        })}
        {blinking
          ? EYE_CELLS.map((cell) => (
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
        {eyesMoved
          ? EYE_CELLS.map((cell) => (
              <rect
                key={`gaze-${cell.x}-${cell.y}`}
                x={cell.x + gaze}
                y={cell.y}
                width={1}
                height={1}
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
      {hearts.map((id, i) => (
        <svg
          key={id}
          className="avatar-heart"
          viewBox="0 0 5 4"
          shapeRendering="crispEdges"
          aria-hidden="true"
          style={{ left: `${38 + (i % 3) * 10}%` }}
        >
          {HEART.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
          ))}
        </svg>
      ))}
    </>
  );
}
