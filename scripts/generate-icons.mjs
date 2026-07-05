/**
 * Generates the PWA icons (public/icons/*.png) with zero dependencies:
 * a hand-rolled PNG encoder + per-pixel drawing of the strip mark.
 * Re-run with `npm run icons` if the brand colors ever change.
 */
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "icons");

// ---- minimal PNG encoder -------------------------------------------------

const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}

function crc32(buf) {
  let c = ~0;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (~c) >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePng(w, h, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- drawing --------------------------------------------------------------

const CREAM = [0xfa, 0xf7, 0xf2, 255];
const PINK = [0xec, 0x6f, 0x9c, 255];
const PHOTO = [0xff, 0xfd, 0xfb, 255];
const CLEAR = [0, 0, 0, 0];

function inRoundRect(px, py, x, y, w, h, r) {
  if (px < x || px > x + w || py < y || py > y + h) return false;
  const dx = Math.max(x + r - px, px - (x + w - r), 0);
  const dy = Math.max(y + r - py, py - (y + h - r), 0);
  return dx * dx + dy * dy <= r * r;
}

/** Returns the color at (px, py) for an icon of the given size. */
function colorAt(px, py, size, maskable) {
  // strip geometry (centered); maskable icons shrink into the safe zone
  const s = maskable ? 0.78 : 1;
  const cx = size / 2;
  const cy = size / 2;
  const sw = size * 0.44 * s;
  const sh = size * 0.72 * s;
  const sx = cx - sw / 2;
  const sy = cy - sh / 2;

  if (inRoundRect(px, py, sx, sy, sw, sh, size * 0.04 * s)) {
    const pad = sw * 0.14;
    const footer = sh * 0.13;
    const gap = pad * 0.55;
    const ph = (sh - pad * 2 - footer - 3 * gap) / 4;
    const pw = sw - pad * 2;
    for (let i = 0; i < 4; i++) {
      const y0 = sy + pad + i * (ph + gap);
      if (inRoundRect(px, py, sx + pad, y0, pw, ph, size * 0.012)) return PHOTO;
    }
    return PINK;
  }
  if (maskable) return CREAM;
  if (inRoundRect(px, py, 0, 0, size, size, size * 0.21)) return CREAM;
  return CLEAR;
}

function drawIcon(size, maskable) {
  const rgba = Buffer.alloc(size * size * 4);
  const offsets = [0.25, 0.75]; // 2×2 supersampling for soft edges
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (const oy of offsets) {
        for (const ox of offsets) {
          const [cr, cg, cb, ca] = colorAt(x + ox, y + oy, size, maskable);
          r += cr; g += cg; b += cb; a += ca;
        }
      }
      const i = (y * size + x) * 4;
      rgba[i] = r / 4;
      rgba[i + 1] = g / 4;
      rgba[i + 2] = b / 4;
      rgba[i + 3] = a / 4;
    }
  }
  return encodePng(size, size, rgba);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, "icon-192.png"), drawIcon(192, false));
writeFileSync(join(OUT_DIR, "icon-512.png"), drawIcon(512, false));
writeFileSync(join(OUT_DIR, "maskable-512.png"), drawIcon(512, true));
console.log("icons written to", OUT_DIR);
