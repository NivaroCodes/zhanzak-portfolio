// The canvas layer with the trails of the satellites. Positions are relative to the centre.
import { CANVAS_MAX_DPR, FRAME_MS, TRAIL_ALPHA, TRAIL_LENGTH, TRAIL_WIDTH } from './orbit';

export type Point = { x: number; y: number; depth: number };

export function createTrails(canvas: HTMLCanvasElement, count: number) {
  const context = canvas.getContext('2d');
  const history: { x: number; y: number }[][] = Array.from({ length: count }, () => []);
  let width = 0;
  let height = 0;
  let colour = '';
  let waited = 0;

  const wipe = () => context?.clearRect(-width / 2, -height / 2, width, height);

  // Forgets the past positions, so a trail never jumps across a resize or a pause.
  const clear = () => {
    history.forEach((points) => (points.length = 0));
    waited = 0;
    wipe();
  };

  const readColour = () => {
    colour = getComputedStyle(canvas).getPropertyValue('--accent').trim();
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, CANVAS_MAX_DPR);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    // The origin is the centre of the stage, like the positions of the satellites.
    context?.setTransform(ratio, 0, 0, ratio, (width * ratio) / 2, (height * ratio) / 2);
    clear();
  };

  // "shown" holds the indexes of the satellites that get a trail in this frame.
  const draw = (positions: Point[], shown: number[], deltaMs: number) => {
    if (!context) return;
    // A position is kept once per 60Hz frame, so a trail is equally long at 120Hz.
    // The 1ms of slack stops a normal 60Hz frame from being skipped.
    waited += deltaMs;
    const keep = waited >= FRAME_MS - 1;
    if (keep) waited = 0;

    wipe();
    context.strokeStyle = colour;
    context.lineCap = 'butt'; // round caps would overlap and look like beads
    history.forEach((points, i) => {
      const { x, y } = positions[i];
      if (shown.includes(i)) {
        let fromX = x;
        let fromY = y;
        for (let k = 0; k < points.length; k++) {
          const fade = 1 - k / TRAIL_LENGTH;
          context.globalAlpha = TRAIL_ALPHA * fade;
          context.lineWidth = Math.max(1, TRAIL_WIDTH * fade);
          context.beginPath();
          context.moveTo(fromX, fromY);
          context.lineTo(points[k].x, points[k].y);
          context.stroke();
          fromX = points[k].x;
          fromY = points[k].y;
        }
      }
      if (keep) {
        points.unshift({ x, y });
        if (points.length > TRAIL_LENGTH) points.pop();
      }
    });
  };

  return { draw, resize, clear, readColour };
}
