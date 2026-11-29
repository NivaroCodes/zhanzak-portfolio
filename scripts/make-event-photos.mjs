// Makes the event photos and the ticket in public/events/ from originals kept outside the repo.
// Run: node scripts/make-event-photos.mjs [folder with the originals]
// sharp drops the metadata of the source by default.

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const originals = process.argv[2] ?? 'C:/Projects/forums';
const output = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'events');

const MAX_WIDTH = 1600;
const SMALL_WIDTH = 720; // the "-720" file, for screens up to 820px (components/EventPhotos.tsx)
const PIXEL_WIDTH = 24; // the "-pixel" file of the reveal, as on the certificate cards

const photo = (n) => `photo_${n}_2026-11-28_19-29-21.jpg`;

const PHOTOS = {
  'digital-qazaqstan-2026': [1, 2, 3, 4],
  'shymkent-ai-forum-2026': [5, 6, 7],
};

// The ticket is a phone screenshot. All numbers are pixels of that 828x1792 file, so check them
// again, and look at the result, if the source changes.
const TICKET = {
  event: 'digital-qazaqstan-2026',
  file: 'photo_2026-11-28_19-30-42.jpg',
  width: 828,
  height: 1792,
  // The ticket ID shares a row with the "Attended" badge, so a crop cannot remove it.
  // A solid box in the card colour is painted over it. "sample" is an empty spot of the card.
  hide: { left: 414, top: 394, width: 188, height: 60 },
  sample: { left: 700, top: 424 },
  // Right of the perforation, so the app logo is out. Below the app header, so the status bar is out.
  crop: { left: 236, top: 382, width: 500, height: 246 },
};

async function save(target, pipeline) {
  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
  await writeFile(target, data);
  console.log(`${path.relative(output, target)}  ${info.width}x${info.height}  ${data.length} bytes`);
}

for (const [slug, numbers] of Object.entries(PHOTOS)) {
  const folder = path.join(output, slug);
  await mkdir(folder, { recursive: true });
  for (const n of numbers) {
    const source = path.join(originals, photo(n));
    const full = sharp(source).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 78 });
    await save(path.join(folder, `photo-${n}.webp`), full);
    const small = sharp(source).rotate().resize({ width: SMALL_WIDTH, withoutEnlargement: true }).webp({ quality: 78 });
    await save(path.join(folder, `photo-${n}-720.webp`), small);
    const pixel = sharp(source).rotate().resize({ width: PIXEL_WIDTH }).webp({ quality: 90 });
    await save(path.join(folder, `photo-${n}-pixel.webp`), pixel);
  }
}

const ticketSource = path.join(originals, TICKET.file);
const { width, height } = await sharp(ticketSource).metadata();
if (width !== TICKET.width || height !== TICKET.height) {
  throw new Error(`The ticket is ${width}x${height}. The boxes are for ${TICKET.width}x${TICKET.height}.`);
}
const pixel = await sharp(ticketSource)
  .extract({ ...TICKET.sample, width: 1, height: 1 })
  .removeAlpha()
  .raw()
  .toBuffer();
const [r, g, b] = pixel;
const cover = { create: { width: TICKET.hide.width, height: TICKET.hide.height, channels: 3, background: { r, g, b } } };
// Two steps: sharp would crop before it composites, which would move the box.
const hidden = await sharp(ticketSource)
  .composite([{ input: cover, left: TICKET.hide.left, top: TICKET.hide.top }])
  .png()
  .toBuffer();
await mkdir(path.join(output, TICKET.event), { recursive: true });
await save(path.join(output, TICKET.event, 'ticket.webp'), sharp(hidden).extract(TICKET.crop).webp({ lossless: true }));
