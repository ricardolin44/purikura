/**
 * Generates the sticker PNGs in public/decorations/ with zero dependencies,
 * using the same hand-rolled PNG encoder approach as generate-icons.mjs.
 * Re-run with `node scripts/generate-decorations.mjs`.
 */
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "decorations");

// ---- minimal PNG encoder (same as generate-icons.mjs) ----------------------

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
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- shapes -----------------------------------------------------------------

/** Classic implicit heart curve: (x² + y² − 1)³ − x²·y³ ≤ 0, y pointing up. */
function inHeart(u, v) {
  const x = (u - 0.5) * 2.7;
  const y = (0.5 - v) * 2.7 + 0.25;
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y <= 0;
}

/** Four-pointed sparkle: |x|^p + |y|^p ≤ 1 with a small p for thin points. */
function inSparkle(u, v) {
  const x = Math.abs((u - 0.5) * 2);
  const y = Math.abs((v - 0.5) * 2);
  return Math.pow(x, 0.55) + Math.pow(y, 0.55) <= 1;
}

function drawShape(size, hex, test) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const rgba = Buffer.alloc(size * size * 4);
  const offsets = [0.25, 0.75]; // 2×2 supersampling for soft edges
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let hits = 0;
      for (const oy of offsets) {
        for (const ox of offsets) {
          if (test((x + ox) / size, (y + oy) / size)) hits++;
        }
      }
      const i = (y * size + x) * 4;
      rgba[i] = r;
      rgba[i + 1] = g;
      rgba[i + 2] = b;
      rgba[i + 3] = (hits / 4) * 255;
    }
  }
  return encodePng(size, size, rgba);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, "heart-pink.png"), drawShape(256, "#EC6F9C", inHeart));
writeFileSync(join(OUT_DIR, "heart-soft.png"), drawShape(256, "#F4A9BE", inHeart));
writeFileSync(join(OUT_DIR, "sparkle-gold.png"), drawShape(256, "#F2C879", inSparkle));
writeFileSync(join(OUT_DIR, "sparkle-white.png"), drawShape(256, "#FFFFFF", inSparkle));
console.log("decorations written to", OUT_DIR);
