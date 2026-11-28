// Geometry of the orbit player. Every orbit is computed from the index of its track.

const TAU = Math.PI * 2;

export const FRONT = Math.PI / 2; // the angle closest to the viewer (bottom of the ellipse)

// ---------- Tuning: every value of the motion and the effects is here ----------

export const FRAME_MS = 16.67; // one 60Hz frame. "Per frame" values are measured against it

// Physics
export const FRICTION_PER_FRAME = 0.985; // share of the spin that is left after one frame
export const FLICK_BOOST = 1.8; // multiplies the pointer speed at the release
export const MAX_SPIN = 0.15; // rad per frame, the hard cap of the spin
export const MAX_SPIN_MOBILE = 0.11; // the same cap below MOBILE_QUERY
export const SPIN_STOP = 0.0004; // rad per ms. A slower spin starts the magnetic snap
export const SNAP_DURATION = 0.8; // seconds of the magnetic snap
export const SNAP_EASE = 'power3.out'; // GSAP ease of the magnetic snap
export const VELOCITY_WINDOW = 100; // ms of pointer samples that give the release speed

// Input
export const DRAG_THRESHOLD = 5; // px before a press becomes a drag
export const WHEEL_PER_RADIAN = 400; // one mouse wheel notch (100) turns 0.25 radians
export const WHEEL_MAX_TURN = 0.6; // rad, the largest turn of one wheel event
export const WHEEL_IDLE_MS = 220; // the wheel must rest this long before the snap
export const GLIDE_SECONDS = 0.7; // glide of a picked satellite to the front

// Hover pull
export const PULL_MAX = 8; // px, the longest move toward the pointer
export const PULL_STRENGTH = 0.35; // share of the pointer distance that the satellite follows
export const PULL_SECONDS = 0.4; // how soft the pull and the spring back feel
export const PULL_EASE = 'power3.out'; // ease while the pointer is over the satellite
export const PULL_RETURN_SECONDS = 0.7; // spring back after the pointer leaves
export const PULL_RETURN_EASE = 'elastic.out(1, 0.45)'; // the spring

// Effects
export const MOBILE_QUERY = '(max-width: 819.98px)'; // the same breakpoint as in globals.css
export const CANVAS_MAX_DPR = 2; // sharper canvases cost frames and look the same
export const EFFECT_SMOOTH_MS = 60; // smooths the measured speed for the core and the stars

export const TRAIL_LENGTH = 18; // past positions in one trail
export const TRAIL_COUNT = 4; // only the satellites closest to the front have a trail
export const TRAIL_COUNT_MOBILE = 2; // the same below MOBILE_QUERY
export const TRAIL_ALPHA = 0.7; // alpha at the head. It falls to 0 at the tail
export const TRAIL_WIDTH = 10; // px at the head. It narrows toward the tail

export const HALO_MIN = 0.25; // lowest halo opacity
export const HALO_MAX = 0.55; // highest halo opacity
export const HALO_LOOP = 2.4; // seconds of one full breath, there and back
export const HALO_LEVEL_FULL = 0.6; // average equalizer level that gives HALO_MAX

export const CORE_SPIN_GAIN = 2; // groove scale added per rad per frame
export const CORE_SPIN_MAX = 0.08; // the largest added groove scale
export const CORE_SECONDS = 0.25; // smoothing of the groove scale

export const WARP_THRESHOLD = 0.015; // rad per frame. A faster spin turns stars into streaks
export const WARP_LENGTH = 40; // px of streak per rad per frame and per px of star size
export const WARP_TRAVEL = 20; // px a star moves per radian and per px of star size

export const PULSE_MIN = 0.25; // orbit flash: first and last opacity
export const PULSE_PEAK = 0.9; // orbit flash: highest opacity
export const PULSE_SECONDS = 0.5; // orbit flash: total time
export const PULSE_ARM = 0.1; // rad a satellite must leave the front before it can flash again
export const PULSE_HIT = 0.02; // rad from the front that counts as "reached"

// ---------- Geometry ----------

// Space kept free around the largest orbit: half a satellite at its largest scale (with hover).
// Narrow stages have smaller satellites (see the container query in globals.css).
const NARROW = 480;
const edgeFor = (size: number) => (size < NARROW ? 39 : 46);

export type Orbit = {
  radius: number; // share of the largest orbit, from 0 to 1
  squash: number; // ry / rx, before the 3D tilt
  tilt: number; // rotation of the ellipse in its plane, in degrees
  speed: number; // radians per second
  phase: number; // start angle in radians
};

export function orbitFor(index: number, count: number): Orbit {
  return {
    radius: count > 1 ? 0.62 + (0.38 * index) / (count - 1) : 1,
    squash: 0.94 - 0.05 * (index % 3),
    tilt: ((index * 47 + 5) % 29) - 14,
    speed: 0.22 / (1 + 0.3 * index),
    // The first track starts at the front, and the others are spread evenly.
    phase: FRONT + (index * TAU) / Math.max(1, count),
  };
}

export function radiiFor(orbit: Orbit, size: number) {
  const rx = Math.max(0, size / 2 - edgeFor(size)) * orbit.radius;
  return { rx, ry: rx * orbit.squash };
}

// A point on the orbit, relative to the centre. "flatten" is cos(angle of the X axis tilt).
// The tilt has no perspective, so this matches the CSS rotateX() of the orbit lines exactly.
export function pointOn(orbit: Orbit, size: number, angle: number, flatten: number) {
  const { rx, ry } = radiiFor(orbit, size);
  const x = rx * Math.cos(angle);
  const y = ry * Math.sin(angle);
  const turn = (orbit.tilt * Math.PI) / 180;
  return {
    x: x * Math.cos(turn) - y * Math.sin(turn),
    y: (x * Math.sin(turn) + y * Math.cos(turn)) * flatten,
    depth: Math.sin(angle), // -1 is the far side, 1 is the front
  };
}

export const normalizeAngle = (angle: number) => ((angle % TAU) + TAU) % TAU;

// The shortest way from one angle to another, from -π to π.
export const shortestTurn = (from: number, to: number) => normalizeAngle(to - from + Math.PI) - Math.PI;
