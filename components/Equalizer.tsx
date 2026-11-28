'use client';

import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';

const BARS = 48;
const USED_BINS = 0.75; // the highest frequencies are almost always silent
const REST = 0.16;
const SPIN_SECONDS = 48; // one full turn of the idle rotation
// A fixed, uneven shape: used for the idle rotation, and while a file plays with reduced motion.
const STILL = Array.from({ length: BARS }, (_, i) => 0.25 + ((i * 7) % 12) / 24);

const barTransform = (i: number, scale: number) =>
  `rotate(${(i * 360) / BARS}deg) translateY(calc(-1 * var(--eq-radius))) scaleY(${scale})`;

// "live": a file is playing and the bars follow it.
// "idle": a Spotify track. Its audio is not accessible, so the ring only turns slowly.
// "rest": a file that is not playing.
export type EqualizerMode = 'live' | 'idle' | 'rest';

// Pixel bars in a ring around the core. Only their transform changes.
type Props = {
  mode: EqualizerMode;
  getAnalyser: () => AnalyserNode | null;
  levelRef: RefObject<number>; // gets the average spectrum level (0 to 1) while a file plays, else 0
};

export function Equalizer({ mode, getAnalyser, levelRef }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ref.current;
    if (!ring) return;
    const bars = Array.from(ring.children) as HTMLElement[];
    const set = (i: number, scale: number) => {
      bars[i].style.transform = barTransform(i, scale);
    };
    const shape = (i: number) => (mode === 'rest' ? REST : STILL[i]);
    bars.forEach((_, i) => set(i, shape(i)));

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (mode === 'idle') {
        gsap.to(ring, { rotation: 360, duration: SPIN_SECONDS, ease: 'none', repeat: -1 });
        return;
      }
      const analyser = mode === 'live' ? getAnalyser() : null;
      if (!analyser) return;

      const data = new Uint8Array(analyser.frequencyBinCount);
      const half = BARS / 2;
      const perBar = (data.length * USED_BINS) / half;

      const tick = () => {
        analyser.getByteFrequencyData(data);
        let total = 0;
        bars.forEach((_, i) => {
          // Both halves of the ring show the same spectrum, so there is no jump at the top.
          const band = i < half ? i : BARS - 1 - i;
          const from = Math.floor(band * perBar);
          const to = Math.max(from + 1, Math.floor((band + 1) * perBar));
          let sum = 0;
          for (let bin = from; bin < to; bin++) sum += data[bin];
          const level = sum / (to - from) / 255;
          total += level;
          set(i, Math.max(REST, level));
        });
        levelRef.current = total / BARS;
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        levelRef.current = 0;
        bars.forEach((_, i) => set(i, shape(i)));
      };
    });

    return () => mm.revert();
  }, [mode, getAnalyser, levelRef]);

  return (
    <div ref={ref} className="equalizer" data-mode={mode} aria-hidden="true">
      {Array.from({ length: BARS }, (_, i) => (
        <span key={i} style={{ transform: barTransform(i, REST) }} />
      ))}
    </div>
  );
}
