// Makes the certificate thumbnails in public/certificates/thumbs/. Run: node scripts/make-cert-thumbs.mjs
// Each crop shows artwork only: no name, certificate ID, QR code or date. If a source file changes,
// open the new thumbnails and check this again.
// The PDF is rendered by Windows.Data.Pdf (see rasterize-pdf.ps1), so a PDF source needs Windows.

import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const scripts = path.dirname(fileURLToPath(import.meta.url));
const certificates = path.join(scripts, '..', 'public', 'certificates');
const output = path.join(certificates, 'thumbs');

const PDF_WIDTH = 1200;

// "crop" is in pixels of the source image. For a PDF, that is page 1 rendered 1200px wide.
const SOURCES = [
  // The central stack of floppy disks. The QR code and the printed date are just below and beside it.
  { name: 'decentrathon-6', file: 'decentrathon-6.pdf', crop: { left: 290, top: 390, width: 620, height: 349 } },
  // The cat, down to the nose and upper whiskers. The organizers' text line starts just below.
  { name: 'genesis-2026', file: 'genesis-2026.png', crop: { left: 1644, top: 1053, width: 708, height: 398 } },
  // The galaxy. The event logo is to the lower left of it.
  { name: 'nasa-space-apps-2026', file: 'nasa-space-apps-2026.png', crop: { left: 285, top: 10, width: 480, height: 270 } },
  // The green 3D shapes on the right panel, clear of the name, signatures and the blue stamp.
  { name: 'christmas-hackathon-2026', file: 'christmas-hackathon-2026.pdf', crop: { left: 748, top: 300, width: 452, height: 254 } },
  // The dark-blue/teal torch emblem and gradient on the upper right, clear of the title, name and stamp.
  { name: 'youthera-2026', file: 'youthera-2026.jpg', crop: { left: 1180, top: 30, width: 700, height: 394 } },
];

const SIZES = [
  { suffix: '', width: 640, height: 360, quality: 82, maxBytes: 120 * 1024 },
  // 13.5px would be exactly 16:9. The card covers its 16:9 box with it, so the extra half pixel is cut.
  { suffix: '-pixel', width: 24, height: 14, quality: 90, maxBytes: 4 * 1024 },
];

async function load(file, temp) {
  const source = path.join(certificates, file);
  if (!file.endsWith('.pdf')) return source;
  const page = path.join(temp, `${path.parse(file).name}.png`);
  execFileSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(scripts, 'rasterize-pdf.ps1'),
      '-Source', source, '-Target', page, '-Width', String(PDF_WIDTH)],
    { stdio: 'inherit' },
  );
  return page;
}

const temp = await mkdtemp(path.join(tmpdir(), 'cert-thumbs-'));
try {
  await mkdir(output, { recursive: true });
  for (const { name, file, crop } of SOURCES) {
    const artwork = await sharp(await load(file, temp)).extract(crop).png().toBuffer();
    for (const { suffix, width, height, quality, maxBytes } of SIZES) {
      // sharp drops the metadata of the source by default.
      const data = await sharp(artwork).resize(width, height, { fit: 'cover' }).webp({ quality }).toBuffer();
      const target = `${name}${suffix}.webp`;
      if (data.length >= maxBytes) throw new Error(`${target} is ${data.length} bytes. The limit is ${maxBytes}.`);
      await writeFile(path.join(output, target), data);
      console.log(`${target}  ${width}x${height}  ${data.length} bytes`);
    }
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
