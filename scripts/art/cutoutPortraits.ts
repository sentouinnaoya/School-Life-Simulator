import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

export function removeBlushBackground(
  inPath: string,
  outPath: string,
  opts: { cleanCardBorder?: boolean } = {},
): void {
  const buf = fs.readFileSync(inPath);
  const png = PNG.sync.read(buf);
  const { width, height, data } = png;

  // Sample background from a clean inner-top spot
  const samplePts: Array<[number, number]> = [
    [Math.floor(width * 0.12), 10],
    [Math.floor(width * 0.12), Math.floor(height * 0.12)],
    [Math.floor(width * 0.88), Math.floor(height * 0.25)],
  ];
  let br = 0;
  let bg = 0;
  let bb = 0;
  for (const [cx, cy] of samplePts) {
    const i = (cy * width + cx) * 4;
    br += data[i] ?? 253;
    bg += data[i + 1] ?? 241;
    bb += data[i + 2] ?? 238;
  }
  br /= samplePts.length;
  bg /= samplePts.length;
  bb /= samplePts.length;

  // Optional cleanup for portraits extracted from character cards (thin pink frame & corner blossom)
  if (opts.cleanCardBorder) {
    const padX = Math.max(8, Math.floor(width * 0.025));
    const cornerX = Math.floor(width * 0.76);
    const cornerY = Math.floor(height * 0.13);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (x < padX || x >= width - padX || (x >= cornerX && y < cornerY)) {
          const idx = (y * width + x) * 4;
          data[idx] = Math.round(br);
          data[idx + 1] = Math.round(bg);
          data[idx + 2] = Math.round(bb);
          data[idx + 3] = 255;
        }
      }
    }
  }

  const colorDist = (idx: number) => {
    const dr = (data[idx] ?? 0) - br;
    const dg = (data[idx + 1] ?? 0) - bg;
    const db = (data[idx + 2] ?? 0) - bb;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const visited = new Uint8Array(width * height);
  const isBg = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const THRESH = 32;
  const enqueue = (x: number, y: number) => {
    const p = y * width + x;
    if (visited[p]) return;
    visited[p] = 1;
    if (colorDist(p * 4) <= THRESH) {
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < width; x++) enqueue(x, 0);
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const p = queue[head++]!;
    const x = p % width;
    const y = (p - x) / width;
    if (x > 0) enqueue(x - 1, y);
    if (x + 1 < width) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y + 1 < height) enqueue(x, y + 1);
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const idx = p * 4;
      if (isBg[p]) {
        data[idx + 3] = 0;
      } else {
        const adjBg =
          (x > 0 && isBg[p - 1]) ||
          (x + 1 < width && isBg[p + 1]) ||
          (y > 0 && isBg[p - width]) ||
          (y + 1 < height && isBg[p + width]);
        if (adjBg) {
          const d = colorDist(idx);
          if (d < 56) {
            data[idx + 3] = Math.max(0, Math.min(255, Math.round(((d - 18) / 38) * 255)));
          }
        }
      }
    }
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, PNG.sync.write(png));
}

if (process.argv[2] && process.argv[3]) {
  const cleanCardBorder = process.argv.includes('--clean-card');
  removeBlushBackground(process.argv[2], process.argv[3], { cleanCardBorder });
}
