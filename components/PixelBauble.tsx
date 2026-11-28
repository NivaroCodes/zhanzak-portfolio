// A Christmas tree bauble: a 12 x 12 pixel circle (24px) with a stalk on top.
const GRID = 12;
const STALK = 3; // rows above the circle

// A cell is in the ball when its centre is inside the circle.
const inside = (x: number, y: number) => Math.hypot(x + 0.5 - GRID / 2, y + 0.5 - GRID / 2) <= GRID / 2;

// One path of the cells that pass the test.
const cells = (test: (x: number, y: number) => boolean) =>
  Array.from({ length: GRID * GRID }, (_, i) => {
    const x = i % GRID;
    const y = Math.floor(i / GRID);
    return test(x, y) ? `M${x} ${y + STALK}h1v1h-1z` : '';
  }).join('');

const BALL = cells(inside);
// The outer cells of the ball: those with a neighbour outside it.
const RIM = cells(
  (x, y) => inside(x, y) && !(inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1)),
);

export function PixelBauble({ rank }: { rank: number }) {
  return (
    <span className="bauble" aria-hidden="true">
      <svg viewBox={`0 0 ${GRID} ${GRID + STALK}`} shapeRendering="crispEdges" focusable="false">
        {/* The hanging loop and the cap. */}
        <path className="bauble-stalk" d="M5 0h2v1H5zM4 1h1v1H4zM7 1h1v1H7zM4 2h4v2H4z" />
        <path className="bauble-ball" d={BALL} />
        <path className="bauble-rim" d={RIM} />
        <path className="bauble-shine" d="M3 5h2v1H3zM2 6h1v2H2z" />
      </svg>
      <span className="bauble-number">{rank}</span>
    </span>
  );
}
