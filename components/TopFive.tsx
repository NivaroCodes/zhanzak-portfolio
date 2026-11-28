'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { PixelBauble } from './PixelBauble';
import { PixelSnow } from './PixelSnow';
import { TrackCover } from './TrackCover';
import { VinylCore } from './VinylCore';
import type { Track } from '../lib/content';
import { whenBooted } from '../lib/boot';
import { useCovers } from '../lib/covers';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const TRIGGER_SHARE = 0.35; // share of the block that must be on screen
const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';
const MOBILE_FLIGHT_QUERY = '(max-width: 767.98px)';
// "bend" is the sideways offset of the Bezier control point, as a share of the straight distance.
// A smaller bend makes the shorter path of the small screens.
const FLIGHT = { ms: 1400, bend: 0.28, maxBend: 220 };
const FLIGHT_MOBILE = { ms: 1000, bend: 0.1, maxBend: 60 };

// "orbit": at home. "out" and "back": in flight. "landed": in the slot beside the list.
type Phase = 'orbit' | 'out' | 'landed' | 'back';

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const reducedMotion = () => window.matchMedia(REDUCE_QUERY).matches;

// The distance from the top of the list to the top of the slot beside one row.
function slotOffset(list: HTMLElement, index: number, size: number) {
  const row = list.children[index] as HTMLElement | undefined;
  if (!row) return 0;
  return clamp(row.offsetTop + row.offsetHeight / 2 - size / 2, 0, Math.max(0, list.offsetHeight - size));
}

type Props = {
  tracks: Track[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  playing: boolean;
  playingIndex: number | null; // the row with the "ON AIR" tag
  orbitRef: RefObject<HTMLElement | null>; // the section that holds the record of the orbit
  endCount: number; // grows every time a track ends
};

// The Top 5 list, and the record that flies from the orbit to the slot beside the selected row.
export function TopFive({ tracks, selectedIndex, onSelect, playing, playingIndex, orbitRef, endCount }: Props) {
  const covers = useCovers(tracks);
  const blockRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const flightRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0); // 0 at the orbit, 1 at the slot. Linear in time.
  const selected = useRef(selectedIndex);
  const [phase, setPhase] = useState<Phase>('orbit');
  const [size, setSize] = useState(0); // the width of the record, the same as in the orbit
  const [offset, setOffset] = useState(0);

  const orbitRecord = useCallback(
    () => orbitRef.current?.querySelector<SVGSVGElement>('.orbit-core .vinyl') ?? null,
    [orbitRef],
  );

  useEffect(() => {
    selected.current = selectedIndex;
  }, [selectedIndex]);

  // The record keeps the size of the orbit record, which follows the width of the orbit stage.
  useEffect(() => {
    const record = orbitRecord();
    const stage = record?.closest('.orbit-stage');
    if (!record || !stage) return;
    // The tilt of the orbit changes the height of the box, but not its width.
    const watcher = new ResizeObserver(() => setSize(record.getBoundingClientRect().width));
    watcher.observe(stage);
    return () => watcher.disconnect();
  }, [orbitRecord]);

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const place = () => setOffset(slotOffset(list, selectedIndex, size));
    place();
    // Fonts and wrapping can change the height of the rows.
    const watcher = new ResizeObserver(place);
    watcher.observe(list);
    return () => watcher.disconnect();
  }, [selectedIndex, size]);

  // The record leaves once per visit, when enough of the block is on screen.
  useEffect(() => {
    const block = blockRef.current;
    if (!block) return;
    let observer: IntersectionObserver | null = null;
    let launched = false;
    const cancel = whenBooted(() => {
      if (launched) return;
      observer = new IntersectionObserver(
        ([entry]) => {
          // The first call also reports a smaller share, so the share is checked here.
          if (launched || !entry.isIntersecting || entry.intersectionRatio < TRIGGER_SHARE - 0.001) return;
          launched = true;
          observer?.disconnect();
          const instant = reducedMotion();
          progress.current = instant ? 1 : 0;
          setPhase(instant ? 'landed' : 'out');
        },
        { threshold: TRIGGER_SHARE },
      );
      observer.observe(block);
    });
    return () => {
      cancel();
      observer?.disconnect();
    };
  }, []);

  const sendHome = useCallback(() => {
    const instant = reducedMotion();
    setPhase((current) => {
      if (current === 'orbit') return current;
      return instant ? 'orbit' : 'back';
    });
  }, []);

  const seenEnds = useRef(endCount);
  useEffect(() => {
    if (endCount === seenEnds.current) return;
    seenEnds.current = endCount;
    sendHome();
  }, [endCount, sendHome]);

  const canReturn = phase === 'out' || phase === 'landed';

  useEffect(() => {
    if (!canReturn) return;
    const onKeyDown = (e: KeyboardEvent) => {
      // Escape belongs to an open dialog or to the boot screen first.
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (document.querySelector('dialog[open]') || document.documentElement.dataset.boot) return;
      sendHome();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canReturn, sendHome]);

  // The orbit hides its own record while the flying one is away.
  useIsomorphicLayoutEffect(() => {
    const record = orbitRecord();
    if (!record || phase === 'orbit') return;
    record.style.visibility = 'hidden';
    return () => {
      record.style.visibility = '';
    };
  }, [phase, orbitRecord]);

  // The flight along a quadratic Bezier curve. Every frame changes only the transform.
  useIsomorphicLayoutEffect(() => {
    if (phase !== 'out' && phase !== 'back') return;
    const layer = flightRef.current;
    const list = listRef.current;
    const dock = dockRef.current;
    const record = orbitRecord();
    const direction = phase === 'out' ? 1 : -1;
    const arrive = () => {
      progress.current = phase === 'out' ? 1 : 0;
      setPhase(phase === 'out' ? 'landed' : 'orbit');
    };
    if (!layer || !list || !dock || !record) {
      arrive();
      return;
    }

    const flight = window.matchMedia(MOBILE_FLIGHT_QUERY).matches ? FLIGHT_MOBILE : FLIGHT;
    const width = record.getBoundingClientRect().width;
    // Set once, before the first paint. They do not change during the flight.
    layer.style.width = `${width}px`;
    layer.style.height = `${width}px`;

    // Both ends are measured in every frame, so the path stays correct while the page scrolls.
    const draw = () => {
      const t = easeInOut(progress.current);
      const from = record.getBoundingClientRect();
      const fromX = from.left + from.width / 2;
      const fromY = from.top + from.height / 2;
      const to = dock.getBoundingClientRect();
      const toX = to.left + to.width / 2;
      const toY = to.top + slotOffset(list, selected.current, width) + width / 2;
      // The orbit record is tilted on the X axis. It flattens its box, and it levels out on the way.
      const tilt = (Math.acos(clamp(from.height / (from.width || 1), 0, 1)) * 180) / Math.PI;

      const dx = toX - fromX;
      const dy = toY - fromY;
      const length = Math.hypot(dx, dy) || 1;
      const bend = Math.min(flight.maxBend, length * flight.bend);
      // Of the two sides of the straight line, take the one to the left, away from the screen edge.
      const side = dy >= 0 ? 1 : -1;
      const controlX = clamp(
        (fromX + toX) / 2 - (side * dy * bend) / length,
        width / 2,
        Math.max(width / 2, document.documentElement.clientWidth - width / 2),
      );
      const controlY = (fromY + toY) / 2 + (side * dx * bend) / length;

      const rest = 1 - t;
      const x = rest * rest * fromX + 2 * rest * t * controlX + t * t * toX - width / 2;
      const y = rest * rest * fromY + 2 * rest * t * controlY + t * t * toY - width / 2;
      layer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateX(${(tilt * rest).toFixed(2)}deg) rotate(${(360 * t).toFixed(2)}deg)`;
    };

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const step = clamp(now - last, 0, 100) / flight.ms;
      last = Math.max(last, now);
      progress.current = clamp(progress.current + direction * step, 0, 1);
      draw();
      if (progress.current === (direction > 0 ? 1 : 0)) arrive();
      else frame = requestAnimationFrame(tick);
    };
    draw();
    frame = requestAnimationFrame(tick);

    // A change to reduced motion in the middle of a flight ends it at once.
    const reduce = window.matchMedia(REDUCE_QUERY);
    const onReduce = () => {
      if (!reduce.matches) return;
      cancelAnimationFrame(frame);
      arrive();
    };
    reduce.addEventListener('change', onReduce);

    return () => {
      cancelAnimationFrame(frame);
      reduce.removeEventListener('change', onReduce);
    };
  }, [phase, orbitRecord]);

  const flying = phase === 'out' || phase === 'back';

  return (
    <section ref={blockRef} className="top-five" aria-labelledby="top-five-title">
      <PixelSnow />
      <h2 id="top-five-title" className="top-five-title">
        TOP 5 //
        <span className="top-five-cursor" aria-hidden="true" /> SETLIST
      </h2>
      <div className="top-five-body">
        <ol ref={listRef} className="top-five-list">
          {tracks.map((track, i) => (
            <li key={track.id}>
              <button
                type="button"
                className="top-five-track"
                aria-current={i === selectedIndex ? 'true' : undefined}
                onClick={() => onSelect(i)}
              >
                <PixelBauble rank={i + 1} />
                <TrackCover track={track} url={covers?.[i]} className="top-five-cover" />
                <span className="top-five-text">
                  <span className="top-five-name">{track.title}</span>
                  <span className="top-five-meta">
                    <span className="top-five-artist">{track.artist}</span>
                    <span className="top-five-year">{track.year}</span>
                    {i === playingIndex ? <span className="top-five-onair">ON AIR</span> : null}
                  </span>
                </span>
                <span className="top-five-scan" aria-hidden="true" />
              </button>
              {/* Above the card, so the selected card slides into it. */}
              <span className="top-five-deck" aria-hidden="true" />
            </li>
          ))}
        </ol>

        <div ref={dockRef} className="top-five-dock" style={{ minWidth: size, minHeight: size }}>
          <div
            className="record-slot"
            data-filled={phase === 'landed'}
            style={{
              width: size,
              height: size,
              marginLeft: -size / 2,
              transform: `translate3d(0, ${offset}px, 0)`,
            }}
            aria-hidden="true"
          >
            {phase === 'landed' ? <VinylCore playing={playing} /> : null}
          </div>

          {/* Moves with the slot. The wrapper moves, because the button uses its own transform on hover. */}
          <div className="top-five-return-place" style={{ transform: `translate3d(0, ${offset + size}px, 0)` }}>
            {/* aria-disabled, not disabled: the button keeps the keyboard focus after it is used. */}
            <button
              type="button"
              className="btn top-five-return"
              aria-disabled={!canReturn}
              onClick={() => {
                if (canReturn) sendHome();
              }}
            >
              Return
            </button>
          </div>
        </div>
      </div>
      <p className="top-five-credit">
        Cover art via{' '}
        <a href="https://open.spotify.com" target="_blank" rel="noreferrer">
          Spotify
        </a>
      </p>

      {/* In the body, so no transformed or clipping parent can move or cut the flying record. */}
      {flying
        ? createPortal(
            <div ref={flightRef} className="record-flight" aria-hidden="true">
              <VinylCore playing={playing} />
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
