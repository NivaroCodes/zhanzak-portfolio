'use client';

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TrackCover } from './TrackCover';
import type { Track } from '../lib/content';
import { useCovers } from '../lib/covers';
import {
  CORE_SECONDS,
  CORE_SPIN_GAIN,
  CORE_SPIN_MAX,
  DRAG_THRESHOLD,
  EFFECT_SMOOTH_MS,
  FLICK_BOOST,
  FRAME_MS,
  FRICTION_PER_FRAME,
  FRONT,
  GLIDE_SECONDS,
  HALO_LEVEL_FULL,
  HALO_LOOP,
  HALO_MAX,
  HALO_MIN,
  MAX_SPIN,
  MAX_SPIN_MOBILE,
  MOBILE_QUERY,
  PULL_EASE,
  PULL_MAX,
  PULL_RETURN_EASE,
  PULL_RETURN_SECONDS,
  PULL_SECONDS,
  PULL_STRENGTH,
  PULSE_ARM,
  PULSE_HIT,
  PULSE_MIN,
  PULSE_PEAK,
  PULSE_SECONDS,
  SNAP_DURATION,
  SNAP_EASE,
  SPIN_STOP,
  TRAIL_COUNT,
  TRAIL_COUNT_MOBILE,
  VELOCITY_WINDOW,
  WHEEL_IDLE_MS,
  WHEEL_MAX_TURN,
  WHEEL_PER_RADIAN,
  normalizeAngle,
  orbitFor,
  pointOn,
  radiiFor,
  shortestTurn,
} from '../lib/orbit';
import { createTrails, type Point } from '../lib/trails';

const TILT_FROM = 70; // degrees on the X axis, when the section enters the screen
const TILT_TO = 55; // and when it leaves
const DIMMED = 0.55; // opacity of a far satellite that is not selected
const COVER_STAGGER_MS = 120; // between the fade-ins of two covers

export type Selection = { index: number; request: number }; // "request" grows on every click

type Drag = {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  moved: boolean;
  samples: { time: number; angle: number }[];
};

type Engine = {
  select: (index: number) => void;
  turn: (radians: number) => void;
  wheel: (radians: number) => void;
  release: (speed: number) => void; // radians per millisecond
  grab: () => void;
  hover: (index: number, on: boolean) => void;
  pull: (index: number, clientX: number, clientY: number) => void;
};

type Props = {
  tracks: Track[];
  selection: Selection;
  onSelect: (index: number) => void;
  playingIndex: number | null; // can differ from the selected track
  sectionRef: RefObject<HTMLElement | null>;
  spinRef: RefObject<number>; // written here, in radians per frame: the star field reads it
  levelRef: RefObject<number>; // the equalizer level while a file plays
  children: ReactNode; // the core: vinyl and equalizer
};

export function OrbitSystem(props: Props) {
  const { tracks, selection, onSelect, playingIndex, sectionRef, spinRef, levelRef, children } = props;
  const stageRef = useRef<HTMLDivElement>(null);
  const planeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const satelliteRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [size, setSize] = useState(0);
  const covers = useCovers(tracks);
  const count = tracks.length;

  // The motion state lives in refs: it changes every frame and must not render React.
  const angles = useRef(tracks.map((_, i) => orbitFor(i, count).phase));
  const rotation = useRef(0); // shared by all orbits: drag, wheel and selection change it
  const selected = useRef(selection.index);
  const held = useRef(true); // the selected satellite stays in front until the user turns the system
  const focus = useRef(tracks.map((_, i) => ({ value: i === selection.index ? 1 : 0 })));
  const engine = useRef<Engine | null>(null);
  const hovered = useRef(-1);
  const keyboardFocus = useRef(false);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const trailRef = useRef<HTMLCanvasElement>(null);
  // The motion effect starts once, so it reads the newest props through this ref.
  const latest = useRef({ selection, onSelect, playingIndex });

  useEffect(() => {
    latest.current = { selection, onSelect, playingIndex };
  });

  useEffect(() => {
    const stage = stageRef.current;
    const section = sectionRef.current;
    if (!stage || !section) return;
    gsap.registerPlugin(ScrollTrigger);

    const orbits = tracks.map((_, i) => orbitFor(i, count));
    const tilt = { angle: 0 };
    let width = stage.clientWidth;
    const positions: Point[] = tracks.map(() => ({ x: 0, y: 0, depth: 0 }));
    const trails = trailRef.current ? createTrails(trailRef.current, count) : null;

    const render = () => {
      if (!width) return;
      const flatten = Math.cos((tilt.angle * Math.PI) / 180);
      for (const plane of planeRefs.current) {
        if (plane) plane.style.transform = `rotateX(${tilt.angle}deg)`;
      }
      satelliteRefs.current.forEach((el, i) => {
        if (!el) return;
        const { x, y, depth } = pointOn(orbits[i], width, angles.current[i] + rotation.current, flatten);
        const near = (depth + 1) / 2; // 0 far, 1 near
        const chosen = focus.current[i].value;
        // 0.8 is the smallest scale: a satellite stays above 44px and its text above 14px.
        const scale = 0.8 + 0.3 * near;
        positions[i] = { x, y, depth };
        const base = DIMMED + 0.25 * near; // the others are dimmed
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = String(Math.min(1, base + (1 - base) * chosen));
        // The core is at 50, so satellites on the far side pass behind it.
        el.style.zIndex = String(i === selected.current && held.current ? 100 : 50 + Math.round(depth * 40));
      });
    };

    const sizeWatcher = new ResizeObserver(() => {
      width = stage.clientWidth;
      setSize(width);
      trails?.resize();
      render();
    });
    sizeWatcher.observe(stage);
    trails?.readColour();
    const themeWatcher = new MutationObserver(() => trails?.readColour());
    themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        reduce: '(prefers-reduced-motion: reduce)',
        mobile: MOBILE_QUERY,
      },
      (context) => {
        const motion = Boolean(context.conditions?.motion);
        const mobile = Boolean(context.conditions?.mobile);
        const maxSpin = mobile ? MAX_SPIN_MOBILE : MAX_SPIN;
        const trailCount = mobile ? TRAIL_COUNT_MOBILE : TRAIL_COUNT;

        // The way from the current place of a satellite to the front.
        const toFront = (index: number) => shortestTurn(angles.current[index] + rotation.current, FRONT);
        const nearest = () =>
          tracks.reduce((best, _, i) => (Math.abs(toFront(i)) < Math.abs(toFront(best)) ? i : best), 0);
        // A snapped satellite is a normal selection: the panel and the Play button follow it.
        const announce = (index: number) => {
          if (index !== latest.current.selection.index) latest.current.onSelect(index);
        };

        if (!motion) {
          // Reduced motion: a flat, still system. It only moves when the user moves it.
          tilt.angle = 0;
          let timer = 0;
          let unsettled = false;
          const setFocus = (index: number) => focus.current.forEach((f, i) => (f.value = i === index ? 1 : 0));
          const place = (index: number) => {
            window.clearTimeout(timer);
            unsettled = false;
            selected.current = index;
            held.current = true;
            rotation.current += toFront(index);
            setFocus(index);
            render();
          };
          // No magnetic snap: the nearest satellite jumps to the front.
          const settle = () => {
            window.clearTimeout(timer);
            if (!unsettled) return;
            const index = nearest();
            place(index);
            announce(index);
          };
          const turn = (radians: number) => {
            window.clearTimeout(timer);
            unsettled = true;
            held.current = false;
            rotation.current += radians;
            render();
          };
          engine.current = {
            grab: () => window.clearTimeout(timer),
            turn,
            wheel: (radians) => {
              turn(radians);
              timer = window.setTimeout(settle, WHEEL_IDLE_MS);
            },
            select: place,
            release: settle,
            hover: () => {},
            pull: () => {},
          };
          setFocus(selected.current);
          render();
          return () => {
            window.clearTimeout(timer);
            engine.current = null;
          };
        }

        let spin = 0; // radians per frame
        let unsettled = false; // the user turned the system and it has not snapped yet
        let wheelUntil = 0;
        let glide: gsap.core.Tween | null = null;
        let snapTarget = -1;
        const stopGlide = () => {
          glide?.kill();
          glide = null;
          snapTarget = -1;
        };
        const grab = () => {
          // A press that stops a moving system must still end on a satellite.
          if (spin || glide) unsettled = true;
          spin = 0;
          stopGlide();
        };
        const turn = (radians: number) => {
          unsettled = true;
          held.current = false;
          rotation.current += radians;
          render();
        };
        const setFocus = (index: number) =>
          focus.current.forEach((f, i) =>
            gsap.to(f, { value: i === index ? 1 : 0, duration: 0.5, ease: 'power2.out', overwrite: true }),
          );
        // Eases the shared rotation until the chosen satellite is at the front.
        const bringToFront = (index: number, duration: number, ease: string) => {
          grab();
          unsettled = false;
          selected.current = index;
          held.current = true;
          setFocus(index);
          const state = { done: 0 };
          const distance = toFront(index);
          let applied = 0;
          glide = gsap.to(state, {
            done: 1,
            duration,
            ease,
            onUpdate: () => {
              rotation.current += (state.done - applied) * distance;
              applied = state.done;
              render();
            },
            onComplete: () => {
              glide = null;
              snapTarget = -1;
            },
          });
        };

        // Hover pull. It has its own element, so it never fights the hover scale.
        const pulls = satelliteRefs.current.map((el) => el?.querySelector<HTMLElement>('.satellite-pull') ?? null);
        const quick = (el: HTMLElement) => ({
          x: gsap.quickTo(el, 'x', { duration: PULL_SECONDS, ease: PULL_EASE }),
          y: gsap.quickTo(el, 'y', { duration: PULL_SECONDS, ease: PULL_EASE }),
        });
        const follow = pulls.map((el) => (el ? quick(el) : null));
        // quickTo has one fixed ease, so the spring back is a separate tween.
        const springs: (gsap.core.Tween | null)[] = pulls.map(() => null);

        engine.current = {
          grab,
          turn,
          wheel: (radians) => {
            wheelUntil = performance.now() + WHEEL_IDLE_MS;
            turn(radians);
          },
          select: (index) => {
            // The snap already moves to this satellite. Its own ease must not be replaced.
            if (index === snapTarget) return;
            bringToFront(index, GLIDE_SECONDS, 'power3.inOut');
          },
          release: (speed) => {
            spin = Math.max(-maxSpin, Math.min(maxSpin, speed * FRAME_MS * FLICK_BOOST));
          },
          pull: (index, clientX, clientY) => {
            const el = satelliteRefs.current[index];
            const pulled = pulls[index];
            const to = follow[index];
            if (!el || !pulled || !to || drag.current?.moved) return;
            springs[index]?.kill();
            springs[index] = null;
            const box = el.getBoundingClientRect();
            const dx = (clientX - box.left - box.width / 2) * PULL_STRENGTH;
            const dy = (clientY - box.top - box.height / 2) * PULL_STRENGTH;
            const length = Math.hypot(dx, dy);
            // The satellite is scaled, so the local move is divided by that scale.
            const scale = box.width / el.offsetWidth || 1;
            const limit = (length > PULL_MAX ? PULL_MAX / length : 1) / scale;
            // The second value is the start: where the spring left the element.
            to.x(dx * limit, Number(gsap.getProperty(pulled, 'x')));
            to.y(dy * limit, Number(gsap.getProperty(pulled, 'y')));
          },
          hover: (index, on) => {
            const el = satelliteRefs.current[index];
            if (!el) return;
            const pulled = pulls[index];
            if (!on && pulled) {
              follow[index]?.x.tween.pause();
              follow[index]?.y.tween.pause();
              springs[index]?.kill();
              springs[index] = gsap.to(pulled, { x: 0, y: 0, duration: PULL_RETURN_SECONDS, ease: PULL_RETURN_EASE });
            }
            gsap.to(el.querySelector('.satellite-body'), {
              scale: on ? 1.12 : 1,
              duration: 0.6,
              ease: on ? 'back.out(3)' : 'power2.out',
              overwrite: true,
            });
            const tip = el.querySelector('.satellite-tip');
            const letters = el.querySelectorAll('.satellite-letter');
            gsap.killTweensOf([tip, ...letters]);
            if (on) {
              gsap.set(tip, { opacity: 1 });
              gsap.fromTo(
                letters,
                { opacity: 0, y: 8 },
                { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', stagger: { amount: 0.35 } },
              );
            } else {
              gsap.to(tip, { opacity: 0, duration: 0.4, ease: 'power1.out' });
            }
          },
        };

        // The tilt follows the scroll only with a mouse. Elsewhere it stays in the middle of its range.
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          gsap.fromTo(
            tilt,
            { angle: TILT_FROM },
            {
              angle: TILT_TO,
              ease: 'none',
              onUpdate: render,
              scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
            },
          );
        } else {
          tilt.angle = (TILT_FROM + TILT_TO) / 2;
        }

        // Halos: Spotify tracks breathe, file tracks follow the equalizer.
        const halos = satelliteRefs.current.map((el) => el?.querySelector<HTMLElement>('.satellite-halo') ?? null);
        const breaths = halos.flatMap((halo, i) =>
          halo && tracks[i].kind !== 'file'
            ? [
                gsap.fromTo(
                  halo,
                  { opacity: HALO_MIN },
                  { opacity: HALO_MAX, duration: HALO_LOOP / 2, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true },
                ),
              ]
            : [],
        );
        const followLevel = () => {
          halos.forEach((halo, i) => {
            if (!halo || tracks[i].kind !== 'file') return;
            // Only the playing track follows the level. The others stay at the lowest glow.
            const level = i === latest.current.playingIndex ? levelRef.current : 0;
            const share = Math.max(0, Math.min(1, level / HALO_LEVEL_FULL));
            halo.style.opacity = (HALO_MIN + (HALO_MAX - HALO_MIN) * share).toFixed(3);
          });
        };

        // Core reaction. quickTo does not accept the "scale" shorthand, so it gets both axes.
        const grooves = stage.querySelector('.vinyl-grooves');
        if (grooves) gsap.set(grooves, { svgOrigin: '20 20' });
        const grooveTo = grooves
          ? (['scaleX', 'scaleY'] as const).map((axis) =>
              gsap.quickTo(grooves, axis, { duration: CORE_SECONDS, ease: 'power2.out' }),
            )
          : [];
        let grooveScale = 1;

        // Passing pulse: one flash when a satellite reaches the front.
        const armed = tracks.map((_, i) => Math.abs(toFront(i)) > PULSE_ARM);
        const lastOff = tracks.map((_, i) => toFront(i));
        const flash = (index: number) => {
          // Queried here, because the lines are rendered after the first size is known.
          const line = stage.querySelectorAll('.orbit-pulse')[index];
          if (!line) return;
          gsap.killTweensOf(line);
          const half = PULSE_SECONDS / 2;
          gsap.fromTo(
            line,
            { opacity: PULSE_MIN },
            {
              opacity: PULSE_PEAK,
              duration: half,
              ease: 'sine.inOut',
              repeat: 1,
              yoyo: true,
              onComplete: () => void gsap.set(line, { opacity: 0 }),
            },
          );
        };
        const watchFront = () => {
          tracks.forEach((_, i) => {
            const off = toFront(i);
            // A change of sign near the front means the satellite went past it in this frame.
            const crossed = off * lastOff[i] < 0 && Math.abs(off - lastOff[i]) < Math.PI;
            if (armed[i] && (crossed || Math.abs(off) < PULSE_HIT)) {
              armed[i] = false;
              flash(i);
            } else if (Math.abs(off) > PULSE_ARM) {
              armed[i] = true;
            }
            lastOff[i] = off;
          });
        };

        let onScreen = false;
        let running = false;
        let lastRotation = rotation.current;
        let speed = 0; // the measured and smoothed spin: drag, wheel, inertia and snap
        const tick = (_: number, deltaMs: number) => {
          const ms = Math.min(deltaMs, 100);
          if (ms <= 0) return;
          const delta = ms / 1000;
          const frames = ms / FRAME_MS;
          if (spin) {
            const left = FRICTION_PER_FRAME ** frames;
            // The exact distance of a spin that decays during this frame: the same at 60Hz and 120Hz.
            rotation.current += (spin * (left - 1)) / Math.log(FRICTION_PER_FRAME);
            spin *= left;
            if (Math.abs(spin) / FRAME_MS < SPIN_STOP) spin = 0;
          }
          if (unsettled && !spin && !drag.current && performance.now() >= wheelUntil) {
            const index = nearest();
            bringToFront(index, SNAP_DURATION, SNAP_EASE);
            snapTarget = index;
            announce(index);
          }
          // The orbits wait while the user points at, drags or keyboard-focuses a satellite.
          const paused = drag.current?.moved || hovered.current >= 0 || keyboardFocus.current;
          if (!paused) {
            orbits.forEach((orbit, i) => {
              if (held.current && i === selected.current) return;
              angles.current[i] += orbit.speed * delta;
            });
          }
          render();

          const moved = (rotation.current - lastRotation) / frames;
          lastRotation = rotation.current;
          const capped = Math.max(-maxSpin, Math.min(maxSpin, moved));
          speed += (capped - speed) * (1 - Math.exp(-ms / EFFECT_SMOOTH_MS));
          if (Math.abs(speed) < 0.0001) speed = 0;
          spinRef.current = speed;

          const scale = 1 + Math.min(Math.abs(speed) * CORE_SPIN_GAIN, CORE_SPIN_MAX);
          if (Math.abs(scale - grooveScale) > 0.0005 || (scale === 1 && grooveScale !== 1)) {
            grooveScale = scale;
            grooveTo.forEach((to) => to(scale));
          }

          if (trails) {
            const front = positions
              .map((_, i) => i)
              .sort((a, b) => positions[b].depth - positions[a].depth)
              .slice(0, trailCount);
            trails.draw(positions, front, ms);
          }
          followLevel();
          watchFront();
        };
        const update = () => {
          const run = onScreen && !document.hidden;
          if (run === running) return;
          running = run;
          breaths.forEach((tween) => tween.paused(!run));
          if (run) {
            lastRotation = rotation.current;
            gsap.ticker.add(tick);
          } else {
            gsap.ticker.remove(tick);
            speed = 0;
            spinRef.current = 0;
            trails?.clear();
          }
        };
        const observer = new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          update();
        });
        observer.observe(stage);
        document.addEventListener('visibilitychange', update);
        followLevel();
        render();

        return () => {
          observer.disconnect();
          document.removeEventListener('visibilitychange', update);
          gsap.ticker.remove(tick);
          stopGlide();
          spinRef.current = 0;
          trails?.clear();
          gsap.killTweensOf(focus.current);
          breaths.forEach((tween) => tween.kill());
          stage
            .querySelectorAll(
              '.satellite-body, .satellite-tip, .satellite-letter, .satellite-pull, .satellite-halo, .orbit-pulse',
            )
            .forEach((el) => {
              gsap.killTweensOf(el);
              gsap.set(el, { clearProps: 'opacity,transform' });
            });
          if (grooves) {
            gsap.killTweensOf(grooves);
            gsap.set(grooves, { scaleX: 1, scaleY: 1 });
          }
          engine.current = null;
        };
      },
    );

    // React adds wheel listeners as passive, so this one is added by hand.
    // It is on the stage only, so the page still scrolls everywhere else.
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // browser zoom
      e.preventDefault();
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? -e.deltaX : e.deltaY;
      const pixels = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? raw * 33 : raw;
      engine.current?.grab();
      engine.current?.wheel(Math.max(-WHEEL_MAX_TURN, Math.min(WHEEL_MAX_TURN, pixels / WHEEL_PER_RADIAN)));
    };
    stage.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      stage.removeEventListener('wheel', onWheel);
      sizeWatcher.disconnect();
      themeWatcher.disconnect();
      mm.revert();
    };
  }, [tracks, count, sectionRef, spinRef, levelRef]);

  // A new request glides the chosen satellite to the front. The first render is already in place.
  useEffect(() => {
    if (selection.request > 0) engine.current?.select(selection.index);
  }, [selection]);

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0 || drag.current) return;
    suppressClick.current = false;
    engine.current?.grab();
    drag.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      moved: false,
      samples: [{ time: e.timeStamp, angle: rotation.current }],
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (!d.moved) {
      const across = Math.abs(e.clientX - d.startX);
      if (across < DRAG_THRESHOLD || across < Math.abs(e.clientY - d.startY)) return;
      d.moved = true;
      // Capture only now: an earlier capture would take the click away from the satellites.
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.classList.add('is-dragging');
    }
    // On the front side, the satellites follow the pointer.
    const radius = Math.max(80, e.currentTarget.clientWidth * 0.35);
    engine.current?.turn(-(e.clientX - d.lastX) / radius);
    d.lastX = e.clientX;
    d.samples = d.samples.filter((s) => e.timeStamp - s.time <= VELOCITY_WINDOW);
    d.samples.push({ time: e.timeStamp, angle: rotation.current });
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    drag.current = null;
    e.currentTarget.classList.remove('is-dragging');
    if (!d.moved) return;
    suppressClick.current = true;
    const recent = d.samples.filter((s) => e.timeStamp - s.time <= VELOCITY_WINDOW);
    const first = recent[0];
    const last = recent[recent.length - 1];
    // No speed if the pointer stopped before the release, or if the browser took the pointer.
    const still = cancelled || !first || !last || last.time === first.time;
    engine.current?.release(still ? 0 : (last.angle - first.angle) / (last.time - first.time));
  };

  // Keeps the title of a satellite inside the stage, so it can never cause a horizontal scroll.
  const placeTip = (el: HTMLElement) => {
    const stage = stageRef.current;
    const tip = el.querySelector<HTMLElement>('.satellite-tip');
    if (!stage || !tip) return;
    const outer = stage.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    const centre = box.left + box.width / 2;
    const shift = Math.max(outer.left + half - centre, Math.min(0, outer.right - half - centre));
    tip.style.setProperty('--tip-shift', `${shift}px`);
    tip.classList.toggle('is-below', box.top - tip.offsetHeight - 16 < outer.top);
  };

  const setHover = (index: number, on: boolean) => {
    const el = satelliteRefs.current[index];
    if (!el) return;
    if (on) placeTip(el);
    el.classList.toggle('is-revealed', on);
    engine.current?.hover(index, on);
  };

  const onFocus = (index: number, e: FocusEvent<HTMLButtonElement>) => {
    if (!e.currentTarget.matches(':focus-visible')) return;
    keyboardFocus.current = true;
    setHover(index, true);
  };

  const onBlur = (index: number) => {
    keyboardFocus.current = false;
    if (hovered.current !== index) setHover(index, false);
  };

  // Left and Right move the focus to the next satellite around the orbit.
  const onKeyDown = (index: number, e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const around = tracks
      .map((_, i) => ({ i, angle: normalizeAngle(angles.current[i] + rotation.current) }))
      .sort((a, b) => a.angle - b.angle);
    const at = around.findIndex((item) => item.i === index);
    // On the front side a smaller angle is further to the right.
    const step = e.key === 'ArrowRight' ? -1 : 1;
    satelliteRefs.current[around[(at + step + count) % count].i]?.focus();
  };

  return (
    <div
      ref={stageRef}
      className="orbit-stage"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endDrag(e, false)}
      onPointerCancel={(e) => endDrag(e, true)}
      onPointerLeave={() => {
        if (drag.current && !drag.current.moved) drag.current = null;
      }}
      onClickCapture={(e) => {
        // A drag that ends on a satellite must not select it. Keyboard clicks have detail 0.
        if (suppressClick.current && e.detail > 0) e.stopPropagation();
        suppressClick.current = false;
      }}
    >
      <div className="orbit-plane" ref={(el) => void (planeRefs.current[0] = el)} aria-hidden="true">
        {size > 0 ? (
          <svg className="orbit-lines" viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}>
            {tracks.map((track, i) => {
              const orbit = orbitFor(i, count);
              const { rx, ry } = radiiFor(orbit, size);
              return (
                <g key={track.id} transform={`rotate(${orbit.tilt})`}>
                  <ellipse
                    className={i === selection.index ? 'orbit-line is-selected' : 'orbit-line'}
                    rx={rx}
                    ry={ry}
                  />
                  <ellipse className="orbit-pulse" rx={rx} ry={ry} />
                </g>
              );
            })}
          </svg>
        ) : null}
      </div>

      {/* Above the orbit lines, below the core and the satellites. */}
      <canvas ref={trailRef} className="orbit-trails" aria-hidden="true" />

      <div className="orbit-plane orbit-core" ref={(el) => void (planeRefs.current[1] = el)}>
        {children}
      </div>

      <div className="satellites" role="group" aria-label="Tracks in orbit. Left and Right move between them.">
        {tracks.map((track, i) => (
          <button
            key={track.id}
            ref={(el) => void (satelliteRefs.current[i] = el)}
            type="button"
            className={i === selection.index ? 'satellite is-selected' : 'satellite'}
            aria-label={`${track.title} by ${track.artist}`}
            aria-pressed={i === selection.index}
            onClick={() => onSelect(i)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onFocus={(e) => onFocus(i, e)}
            onBlur={() => onBlur(i)}
            onPointerEnter={(e) => {
              if (e.pointerType === 'touch') return;
              hovered.current = i;
              setHover(i, true);
              engine.current?.pull(i, e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.pointerType !== 'touch') engine.current?.pull(i, e.clientX, e.clientY);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'touch') return;
              hovered.current = -1;
              setHover(i, false);
            }}
          >
            <span className="satellite-pull" aria-hidden="true">
              <span className="satellite-halo" />
              <span className="satellite-body">
                <TrackCover
                  track={track}
                  url={covers?.[i]}
                  className="satellite-cover"
                  style={{ animationDelay: `${i * COVER_STAGGER_MS}ms` }}
                />
              </span>
            </span>
            <span className="satellite-tip" aria-hidden="true">
              {track.title.split(' ').map((word, w) => (
                <span className="satellite-word" key={w}>
                  {Array.from(word).map((letter, l) => (
                    <span className="satellite-letter" key={l}>
                      {letter}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
