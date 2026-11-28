// The pixel art of the avatar, shared by components/PixelAvatar.tsx and app/opengraph-image.tsx.
// It is an original placeholder and does not depict any real person.
// The outline is generated automatically from the mask, so edits stay simple:
// G = hoodie, g = hoodie shadow, A = accent, S = skin, H = hair, E = eyes, M = mouth, P = pants.
// Every row must be exactly 16 characters.

export const MASK = [
  '................',
  '.....HHHHHH.....',
  '....HHHHHHHH....',
  '...HHHHHHHHHH...',
  '..HHHSSSSSSHHH..',
  '..HHSSSSSSSSHH..',
  '..HHSESSSSESHH..',
  '..HHSSSSSSSSHH..',
  '..HHSSSMMSSSHH..',
  '...HSSSSSSSSH...',
  '.......SS.......',
  '.GGGGGGggGGGGGG.',
  '.GGGGGGGAAGGGGG.',
  '.GGGGGGGGGGGGGG.',
  '.GGGGgGGGGgGGGG.',
  '.SPPPPP..PPPPPS.',
];

export const COLORS: Record<string, string> = {
  H: '#3b2420',
  S: '#f3c7a1',
  E: '#2a1420',
  M: '#b5476a',
  G: '#8d93a0',
  g: '#686e7c',
  A: '#e8285f',
  P: '#2f3440',
  O: '#1d0f19', // outline
};

export type Cell = { x: number; y: number; c: string };

// The coloured pixels, plus an outline pixel next to every filled one.
export function buildCells(): Cell[] {
  const h = MASK.length;
  const w = MASK[0].length;
  const filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < w && y < h && MASK[y][x] !== '.';

  const cells: Cell[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = MASK[y][x];
      if (ch !== '.') {
        cells.push({ x, y, c: COLORS[ch] ?? COLORS.G });
      } else if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) {
        cells.push({ x, y, c: COLORS.O });
      }
    }
  }
  return cells;
}
