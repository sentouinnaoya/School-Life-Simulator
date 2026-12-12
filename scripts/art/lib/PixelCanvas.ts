import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

export type RGBA = [number, number, number, number];
export type ColorInput = string | RGBA;

export function hex(code: string, a = 255): RGBA {
  const clean = code.startsWith('#') ? code.slice(1) : code;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
    a,
  ];
}

export function toRGBA(c: ColorInput): RGBA {
  return typeof c === 'string' ? hex(c) : c;
}

export function mix(a: ColorInput, b: ColorInput, t: number): RGBA {
  const ca = toRGBA(a);
  const cb = toRGBA(b);
  return [
    Math.round(ca[0] + (cb[0] - ca[0]) * t),
    Math.round(ca[1] + (cb[1] - ca[1]) * t),
    Math.round(ca[2] + (cb[2] - ca[2]) * t),
    ca[3],
  ];
}

export function shade(c: ColorInput, t: number): RGBA {
  return t < 0 ? mix(c, '#1c1426', -t) : mix(c, '#ffffff', t);
}

export function alpha(c: ColorInput, a: number): RGBA {
  const rgba = toRGBA(c);
  return [rgba[0], rgba[1], rgba[2], a];
}

export class PixelCanvas {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.data = new Uint8ClampedArray(width * height * 4);
  }

  px(x: number, y: number, color: ColorInput): void {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height) return;
    const c = toRGBA(color);
    const idx = (iy * this.width + ix) * 4;
    const sa = c[3] / 255;
    if (sa <= 0) return;
    if (sa >= 1) {
      this.data[idx] = c[0];
      this.data[idx + 1] = c[1];
      this.data[idx + 2] = c[2];
      this.data[idx + 3] = 255;
      return;
    }
    const da = (this.data[idx + 3] ?? 0) / 255;
    const oa = sa + da * (1 - sa);
    if (oa <= 0) return;
    this.data[idx] = Math.round((c[0] * sa + (this.data[idx] ?? 0) * da * (1 - sa)) / oa);
    this.data[idx + 1] = Math.round((c[1] * sa + (this.data[idx + 1] ?? 0) * da * (1 - sa)) / oa);
    this.data[idx + 2] = Math.round((c[2] * sa + (this.data[idx + 2] ?? 0) * da * (1 - sa)) / oa);
    this.data[idx + 3] = Math.round(oa * 255);
  }

  get(x: number, y: number): RGBA {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return [0, 0, 0, 0];
    const idx = (y * this.width + x) * 4;
    return [
      this.data[idx] ?? 0,
      this.data[idx + 1] ?? 0,
      this.data[idx + 2] ?? 0,
      this.data[idx + 3] ?? 0,
    ];
  }

  rect(x: number, y: number, w: number, h: number, color: ColorInput): void {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        this.px(i, j, color);
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: ColorInput): void {
    for (let y = Math.floor(cy - ry) - 1; y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx) - 1; x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) {
          this.px(x, y, color);
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color: ColorInput): void {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let k = 0; k <= steps; k++) {
      this.px(
        Math.round(x0 + ((x1 - x0) * k) / steps),
        Math.round(y0 + ((y1 - y0) * k) / steps),
        color,
      );
    }
  }

  blit(
    src: PixelCanvas,
    dx: number,
    dy: number,
    opts: { flipX?: boolean; scale?: number } = {},
  ): void {
    const scale = opts.scale ?? 1;
    for (let y = 0; y < src.height; y++) {
      for (let x = 0; x < src.width; x++) {
        const c = src.get(opts.flipX ? src.width - 1 - x : x, y);
        if (c[3] === 0) continue;
        for (let sj = 0; sj < scale; sj++) {
          for (let si = 0; si < scale; si++) {
            this.px(dx + x * scale + si, dy + y * scale + sj, c);
          }
        }
      }
    }
  }

  outline(colorFn: (neighbor: RGBA) => ColorInput): void {
    const copy = new PixelCanvas(this.width, this.height);
    copy.data.set(this.data);
    const dirs: Array<[number, number]> = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (copy.get(x, y)[3] > 0) continue;
        for (const [ox, oy] of dirs) {
          const n = copy.get(x + ox, y + oy);
          if (n[3] > 180) {
            this.px(x, y, colorFn(n));
            break;
          }
        }
      }
    }
  }

  savePNG(outPath: string): void {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const png = new PNG({ width: this.width, height: this.height });
    png.data = Buffer.from(this.data);
    fs.writeFileSync(outPath, PNG.sync.write(png));
  }
}
