'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import type { Track } from '../lib/content';
import type { AudioStatus } from '../lib/usePlayback';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type Props = {
  track: Track;
  orbit: number; // 1 for the innermost orbit
  status: AudioStatus;
  embedOpen: boolean;
  animate: boolean; // false for the panel of the first page view
  onToggle: () => void;
};

// The info panel of the selected track. The parent gives it a key, so every track gets a new panel.
export function TrackPanel({ track, orbit, status, embedOpen, animate, onToggle }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldAnimate = useRef(animate);
  const isFile = track.kind === 'file';
  const active = isFile ? status === 'playing' || status === 'loading' : embedOpen;

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || !shouldAnimate.current) return;
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', clearProps: 'opacity,transform' },
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={ref} className="track-info">
      <h2 className="track-title">{track.title}</h2>
      <p className="track-artist">{track.artist}</p>
      <p className="track-line">
        orbit {String(orbit).padStart(2, '0')} · {track.coverLabel}
      </p>

      <button type="button" className="btn btn-primary track-play" onClick={onToggle}>
        {!active ? 'Play' : isFile ? 'Pause' : 'Close player'}
      </button>

      {track.kind === 'file' ? (
        <p className="track-note" role="status">
          {status === 'loading' ? 'Loading…' : null}
          {status === 'error'
            ? `The audio could not be played. Check that ${track.src} exists in the public folder.`
            : null}
        </p>
      ) : null}
    </div>
  );
}
