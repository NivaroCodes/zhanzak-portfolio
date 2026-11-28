'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const GRID = 40; // pixels per side
const CENTRE = GRID / 2;

// All grid cells whose centre is between the two radii, as one SVG path.
function pixelRing(inner: number, outer: number) {
  let d = '';
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const r = Math.hypot(x + 0.5 - CENTRE, y + 0.5 - CENTRE);
      if (r >= inner && r < outer) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return d;
}

const DISC = pixelRing(0, 19);
const GLOW = pixelRing(19, 20);
const GROOVES = [pixelRing(9.5, 10.5), pixelRing(12.5, 13.5), pixelRing(15.5, 16.5)];
const LABEL = pixelRing(0, 7);
const HOLE = pixelRing(0, 1.5);

// A pixel vinyl. While a track plays, the grooves pulse (scale only).
export function VinylCore({ playing }: { playing: boolean }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || !playing) return;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to(svg.querySelectorAll('.vinyl-groove'), {
        scale: 1.07,
        svgOrigin: `${CENTRE} ${CENTRE}`,
        duration: 0.5,
        ease: 'sine.inOut',
        stagger: { each: 0.14, repeat: -1, yoyo: true },
      });
    });

    return () => mm.revert();
  }, [playing]);

  return (
    <svg
      ref={ref}
      className="vinyl"
      viewBox={`0 0 ${GRID} ${GRID}`}
      shapeRendering="crispEdges"
      data-playing={playing}
      aria-hidden="true"
    >
      <path className="vinyl-disc" d={DISC} />
      <path className="vinyl-glow" d={GLOW} />
      {/* The group scales with the spin speed (see OrbitSystem). The paths pulse while playing. */}
      <g className="vinyl-grooves">
        {GROOVES.map((d, i) => (
          <path key={i} className="vinyl-groove" d={d} />
        ))}
      </g>
      <path className="vinyl-label" d={LABEL} />
      <path className="vinyl-hole" d={HOLE} />
    </svg>
  );
}
