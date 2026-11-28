'use client';

import { useEffect, useRef } from 'react';

const FLAKES = 26; // never more than 30
const ROW = 12; // the flakes that start as a row above the heading
const BAND = 40; // px, the height of that row. The same as the top padding of .top-five
const MAX_DPR = 2;

// Fixed "random" values from 0 to 1, so a resize does not reshuffle the snow.
const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

// Two pixel shapes, as [column, row] cells of a 5 x 5 grid.
const SHAPES = [
  [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [2, 3], [2, 4]],
  [[0, 0], [4, 0], [1, 1], [3, 1], [2, 2], [1, 3], [3, 3], [0, 4], [4, 4]],
];

const SNOW = Array.from({ length: FLAKES }, (_, i) => ({
  // The row is spread evenly. The other flakes have any place.
  x: i < ROW ? (i + 0.2 + 0.6 * hash(i + 11)) / ROW : hash(i + 211),
  y: hash(i + 411),
  cell: i % 3 === 0 ? 2 : 1, // px per cell: flakes of 5px and 10px
  speed: 8 + 12 * hash(i + 611), // px per second
  shape: SHAPES[i % SHAPES.length],
}));

// The snow behind the Top 5 block. It stops while the pointer is over the block.
export function PixelSnow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const block = canvas?.parentElement;
    const context = canvas?.getContext('2d');
    if (!canvas || !block || !context) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let colour = '';
    let edge = '';
    let seconds = 0; // time the snow has fallen
    let frame = 0;
    let last = 0;
    let onScreen = false;
    let hovered = false;

    const draw = () => {
      context.clearRect(0, 0, width, height);
      SNOW.forEach((flake, i) => {
        const size = flake.cell * 5;
        const start = i < ROW ? 4 + flake.y * (BAND - size - 8) : BAND + flake.y * Math.max(0, height - BAND);
        const span = height + size;
        const left = Math.round(flake.x * Math.max(0, width - size - 1));
        const top = Math.round(((start + size + seconds * flake.speed) % span) - size);
        // The edge, one pixel down and right, keeps white snow visible on the light background.
        for (const [fill, shift] of [[edge, 1], [colour, 0]] as const) {
          context.fillStyle = fill;
          for (const [x, y] of flake.shape) {
            context.fillRect(left + x * flake.cell + shift, top + y * flake.cell + shift, flake.cell, flake.cell);
          }
        }
      });
    };

    const tick = (now: number) => {
      seconds += Math.max(0, Math.min(now - last, 100)) / 1000;
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };

    // The loop runs only while the snow can be seen and may move.
    const update = () => {
      const run = onScreen && !hovered && !document.hidden && !reduce.matches;
      if (run && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!run && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const readColours = () => {
      const style = getComputedStyle(canvas);
      colour = style.getPropertyValue('--snow').trim();
      edge = style.getPropertyValue('--snow-edge').trim();
      draw();
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };

    // Reduced motion shows the first picture: the row above the heading and a few still flakes.
    const onReduce = () => {
      if (reduce.matches) seconds = 0;
      draw();
      update();
    };

    // A tap is not a hover, so touch does not stop the snow.
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      hovered = true;
      update();
    };
    const onLeave = () => {
      hovered = false;
      update();
    };

    readColours();
    resize();
    const sizeWatcher = new ResizeObserver(resize);
    sizeWatcher.observe(canvas);
    const themeWatcher = new MutationObserver(readColours);
    themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const viewWatcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    viewWatcher.observe(canvas);
    document.addEventListener('visibilitychange', update);
    reduce.addEventListener('change', onReduce);
    block.addEventListener('pointerenter', onEnter);
    block.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(frame);
      sizeWatcher.disconnect();
      themeWatcher.disconnect();
      viewWatcher.disconnect();
      document.removeEventListener('visibilitychange', update);
      reduce.removeEventListener('change', onReduce);
      block.removeEventListener('pointerenter', onEnter);
      block.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} className="top-five-snow" aria-hidden="true" />;
}
