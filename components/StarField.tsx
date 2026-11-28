'use client';

import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { CANVAS_MAX_DPR, FRAME_MS, WARP_LENGTH, WARP_THRESHOLD, WARP_TRAVEL } from '../lib/orbit';

const PER_LAYER = 40; // three layers, 120 stars
// From far to near. Near stars are bigger, faster and react more to the pointer.
const LAYERS = [
  { size: 2, alpha: 0.35, drift: 3, shift: 5 },
  { size: 3, alpha: 0.5, drift: 6, shift: 11 },
  { size: 4, alpha: 0.7, drift: 10, shift: 20 },
];

// Fixed "random" positions from 0 to 1, so a resize does not reshuffle the sky.
const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const STARS = Array.from({ length: PER_LAYER * LAYERS.length }, (_, i) => ({
  x: hash(i + 1),
  y: hash(i + 1001),
  layer: LAYERS[i % LAYERS.length],
}));

const wrap = (value: number, size: number) => ((value % size) + size) % size;

export function StarField({ spinRef }: { spinRef: RefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let colour = '';
    let time = 0;
    let travel = 0; // radians the stars have followed the spin
    let warp = 0; // the spin in this frame, in radians per frame
    const pointer = { x: 0, y: 0 }; // from -0.5 to 0.5
    const eased = { x: 0, y: 0 };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = colour;
      const fast = Math.abs(warp) > WARP_THRESHOLD;
      for (const { x, y, layer } of STARS) {
        context.globalAlpha = layer.alpha;
        // A positive spin moves the front of the orbits to the left, and the stars with it.
        const moved = travel * layer.size * WARP_TRAVEL;
        const left = Math.round(wrap(x * width + time * layer.drift - eased.x * layer.shift - moved, width));
        const top = Math.round(wrap(y * height + time * layer.drift * 0.35 - eased.y * layer.shift, height));
        // Below the threshold this is 0, so the star is a normal dot.
        const streak = fast ? Math.round(Math.abs(warp) * layer.size * WARP_LENGTH) : 0;
        // The streak lies behind the star, against the direction of its motion.
        context.fillRect(warp > 0 ? left : left - streak, top, layer.size + streak, layer.size);
      }
    };

    const readColour = () => {
      colour = getComputedStyle(canvas).getPropertyValue('--star').trim();
      draw();
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, CANVAS_MAX_DPR);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };

    readColour();
    resize();
    const sizeWatcher = new ResizeObserver(resize);
    sizeWatcher.observe(canvas);
    const themeWatcher = new MutationObserver(readColour);
    themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const mm = gsap.matchMedia();

    mm.add(
      { motion: '(prefers-reduced-motion: no-preference)', fine: '(pointer: fine)' },
      (context_) => {
        const { motion, fine } = context_.conditions as { motion: boolean; fine: boolean };
        if (!motion) return;
        let onScreen = false;
        let running = false;

        const tick = (_: number, deltaMs: number) => {
          const delta = Math.min(deltaMs, 100) / 1000;
          time += delta;
          warp = spinRef.current;
          travel += warp * (Math.min(deltaMs, 100) / FRAME_MS);
          const follow = 1 - Math.exp(-delta * 4);
          eased.x += (pointer.x - eased.x) * follow;
          eased.y += (pointer.y - eased.y) * follow;
          draw();
        };
        // The loop runs only while the stars can be seen.
        const update = () => {
          const run = onScreen && !document.hidden;
          if (run === running) return;
          running = run;
          if (run) gsap.ticker.add(tick);
          else gsap.ticker.remove(tick);
        };
        const onPointer = (e: PointerEvent) => {
          pointer.x = e.clientX / window.innerWidth - 0.5;
          pointer.y = e.clientY / window.innerHeight - 0.5;
        };

        const observer = new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          update();
        });
        observer.observe(canvas);
        document.addEventListener('visibilitychange', update);
        if (fine) window.addEventListener('pointermove', onPointer, { passive: true });

        return () => {
          observer.disconnect();
          document.removeEventListener('visibilitychange', update);
          window.removeEventListener('pointermove', onPointer);
          gsap.ticker.remove(tick);
          pointer.x = pointer.y = eased.x = eased.y = time = travel = warp = 0;
          draw();
        };
      },
    );

    return () => {
      mm.revert();
      sizeWatcher.disconnect();
      themeWatcher.disconnect();
    };
  }, [spinRef]);

  return <canvas ref={ref} className="star-field" aria-hidden="true" />;
}
