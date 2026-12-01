// Tiny Robot Coffee Buddy — a cozy procedural portrait.
// Node stdlib only. Deterministic: no clock, no randomness, no network.
// Writes a 1024x1024 PNG to $MAKEFUN_OUTPUT_DIR/entry.png (default: out/).
import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;
const img = new Uint8Array(W * H * 3);

type RGB = [number, number, number];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

// Composite one pixel with alpha.
function put(x: number, y: number, c: RGB, alpha: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H || alpha <= 0) return;
  const i = (y * W + x) * 3;
  const a = alpha > 1 ? 1 : alpha;
  img[i] = Math.round(img[i] * (1 - a) + c[0] * a);
  img[i + 1] = Math.round(img[i + 1] * (1 - a) + c[1] * a);
  img[i + 2] = Math.round(img[i + 2] * (1 - a) + c[2] * a);
}

// Filled ellipse (optionally rotated, in radians) with a soft edge.
function ellipse(
  cx: number, cy: number, rx: number, ry: number,
  c: RGB, alpha: number, rot = 0,
): void {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const x0 = Math.max(0, Math.floor(cx - rx - ry - 2));
  const x1 = Math.min(W - 1, Math.ceil(cx + rx + ry + 2));
  const y0 = Math.max(0, Math.floor(cy - rx - ry - 2));
  const y1 = Math.min(H - 1, Math.ceil(cy + rx + ry + 2));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const u = (dx * cos + dy * sin) / rx;
      const v = (-dx * sin + dy * cos) / ry;
      const r = Math.sqrt(u * u + v * v);
      const a = alpha * (1 - smoothstep(0.94, 1.0, r));
      if (a > 0.004) put(x, y, c, a);
    }
  }
}

function circle(cx: number, cy: number, r: number, c: RGB, alpha: number): void {
  ellipse(cx, cy, r, r, c, alpha);
}

// Filled axis-aligned rectangle with a soft edge.
function rect(
  x0: number, y0: number, x1: number, y1: number, c: RGB, alpha: number,
): void {
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H - 1, Math.ceil(y1)); y++) {
    for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(W - 1, Math.ceil(x1)); x++) {
      const ex = smoothstep(x0, x0 + 2, x + 0.5) * (1 - smoothstep(x1 - 2, x1, x + 0.5));
      const ey = smoothstep(y0, y0 + 2, y + 0.5) * (1 - smoothstep(y1 - 2, y1, y + 0.5));
      const a = alpha * ex * ey;
      if (a > 0.004) put(x, y, c, a);
    }
  }
}

// Filled triangle with a soft edge (for the little heart's point).
function triangle(
  ax: number, ay: number, bx: number, by: number,
  cx: number, cy: number, c: RGB, alpha: number,
): void {
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 2));
  const x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx) + 2));
  const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - 2));
  const y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy) + 2));
  const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const w0 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / d;
      const w1 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / d;
      const w2 = 1 - w0 - w1;
      const m = Math.min(w0, w1, w2);
      const a = alpha * smoothstep(0, 0.06, m);
      if (a > 0.004) put(x, y, c, a);
    }
  }
}

// Stamp small dots along an arc (smiles, brows, steam curls).
function arcDots(
  cx: number, cy: number, rx: number, ry: number,
  a0: number, a1: number, dotR: number, c: RGB, alpha: number,
): void {
  const steps = Math.max(8, Math.floor((a1 - a0) * Math.max(rx, ry) / 3));
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    circle(cx + rx * Math.cos(a), cy + ry * Math.sin(a), dotR, c, alpha);
  }
}

// ---------- palette ----------
const SKY_TOP: RGB = [255, 224, 178];
const SKY_BOT: RGB = [255, 188, 138];
const HALO: RGB = [255, 244, 220];
const TEAL: RGB = [94, 196, 188];
const TEAL_DARK: RGB = [58, 148, 148];
const TEAL_LIGHT: RGB = [150, 224, 214];
const FACE: RGB = [255, 248, 230];
const DARK: RGB = [46, 52, 54];
const WHITE: RGB = [255, 255, 255];
const BLUSH: RGB = [244, 150, 148];
const MUSTARD: RGB = [240, 178, 62];
const CREAM_CUP: RGB = [255, 250, 238];
const COFFEE: RGB = [122, 74, 42];
const COFFEE_DARK: RGB = [92, 54, 30];
const WOOD: RGB = [186, 128, 78];
const WOOD_DARK: RGB = [150, 98, 56];
const SHADOW: RGB = [120, 66, 30];

// ---------- background: warm vertical gradient + soft halo ----------
for (let y = 0; y < H; y++) {
  const t = y / (H - 1);
  const r = SKY_TOP[0] * (1 - t) + SKY_BOT[0] * t;
  const g = SKY_TOP[1] * (1 - t) + SKY_BOT[1] * t;
  const b = SKY_TOP[2] * (1 - t) + SKY_BOT[2] * t;
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    img[i] = Math.round(r);
    img[i + 1] = Math.round(g);
    img[i + 2] = Math.round(b);
  }
}
// Radial glow centred on the robot.
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const dx = (x - 512) / 580;
    const dy = (y - 470) / 580;
    const d = Math.sqrt(dx * dx + dy * dy);
    const a = 0.55 * (1 - smoothstep(0.25, 1.0, d));
    if (a > 0.004) put(x, y, HALO, a);
  }
}
// Soft bokeh dots in the warm sky.
circle(150, 170, 34, [255, 240, 205], 0.5);
circle(880, 140, 26, [255, 240, 205], 0.5);
circle(910, 330, 18, [255, 244, 214], 0.45);
circle(110, 380, 20, [255, 244, 214], 0.4);
circle(830, 90, 12, WHITE, 0.6);
circle(200, 90, 10, WHITE, 0.55);

// ---------- wooden table ----------
rect(0, 822, 1024, 1024, WOOD, 1);
rect(0, 822, 1024, 830, [214, 156, 100], 1);
rect(0, 900, 1024, 906, WOOD_DARK, 0.55);
rect(0, 968, 1024, 974, WOOD_DARK, 0.45);

// ---------- ground shadow under the robot ----------
ellipse(500, 838, 260, 34, SHADOW, 0.18);

// ---------- antenna (behind the head) ----------
rect(506, 196, 518, 268, TEAL_DARK, 1);
circle(512, 186, 26, MUSTARD, 1);
circle(512, 186, 26, [255, 214, 110], 0.5);
circle(512, 186, 14, [255, 232, 150], 1);
circle(504, 178, 5, WHITE, 0.9);

// ---------- ear bolts ----------
circle(322, 400, 30, TEAL_DARK, 1);
circle(322, 400, 16, MUSTARD, 1);
circle(702, 400, 30, TEAL_DARK, 1);
circle(702, 400, 16, MUSTARD, 1);

// ---------- head ----------
ellipse(512, 400, 192, 172, TEAL, 1);
ellipse(512, 400, 192, 172, TEAL_LIGHT, 0.25);
ellipse(512, 408, 152, 132, FACE, 1); // face screen
ellipse(512, 340, 110, 46, WHITE, 0.35); // screen sheen

// ---------- eyes: big, round, sparkling ----------
for (const ex of [452, 572]) {
  circle(ex, 396, 38, DARK, 1);
  circle(ex, 396, 38, [18, 22, 24], 0.4);
  circle(ex - 13, 382, 12, WHITE, 0.95); // main sparkle
  circle(ex + 11, 410, 6, WHITE, 0.8); // small sparkle
  // Happy raised brow.
  arcDots(ex, 344, 34, 20, Math.PI * 1.15, Math.PI * 1.85, 6, TEAL_DARK, 0.9);
}

// ---------- blush + smile ----------
ellipse(392, 470, 34, 20, BLUSH, 0.6);
ellipse(632, 470, 34, 20, BLUSH, 0.6);
arcDots(512, 452, 42, 30, Math.PI * 0.15, Math.PI * 0.85, 5, DARK, 0.9);

// ---------- mustard scarf around the neck ----------
ellipse(512, 566, 168, 42, MUSTARD, 1);
ellipse(512, 566, 168, 42, [248, 196, 92], 0.4);
// Scarf tail fluttering off to the left.
ellipse(352, 596, 26, 66, MUSTARD, 1, 0.45);
ellipse(352, 596, 26, 66, [248, 196, 92], 0.35);
circle(338, 650, 12, [222, 158, 44], 1);

// ---------- body ----------
ellipse(512, 690, 168, 140, TEAL, 1);
ellipse(512, 690, 168, 140, TEAL_LIGHT, 0.22);
ellipse(512, 700, 108, 88, FACE, 1); // belly panel
// Chest lights.
circle(472, 668, 12, [235, 92, 92], 1);
circle(512, 668, 12, MUSTARD, 1);
circle(552, 668, 12, [110, 200, 120], 1);
circle(472, 668, 4, WHITE, 0.7);
circle(512, 668, 4, WHITE, 0.7);
circle(552, 668, 4, WHITE, 0.7);
// Belly smile line.
arcDots(512, 716, 40, 26, Math.PI * 0.15, Math.PI * 0.85, 4, TEAL_DARK, 0.55);

// ---------- left arm (viewer left): bent, small open hand ----------
ellipse(360, 640, 26, 78, TEAL, 1, 0.5);
circle(322, 712, 30, TEAL, 1);
circle(322, 712, 30, TEAL_DARK, 0.25);
circle(306, 700, 10, FACE, 1);
circle(322, 692, 10, FACE, 1);
circle(338, 700, 10, FACE, 1);

// ---------- feet ----------
ellipse(440, 822, 62, 30, TEAL_DARK, 1);
ellipse(584, 822, 62, 30, TEAL_DARK, 1);
ellipse(440, 814, 44, 16, TEAL, 0.8);
ellipse(584, 814, 44, 16, TEAL, 0.8);

// ---------- right arm (viewer right): reaching up to hold the cup ----------
ellipse(668, 640, 26, 82, TEAL, 1, -0.55);
circle(706, 706, 30, TEAL, 1);

// ---------- coffee cup, held up beside the face ----------
ellipse(742, 640, 92, 78, CREAM_CUP, 1); // cup body
ellipse(742, 640, 92, 78, [232, 214, 190], 0.25);
ellipse(742, 596, 78, 26, COFFEE, 1); // coffee surface
ellipse(742, 596, 78, 26, COFFEE_DARK, 0.3);
ellipse(742, 592, 52, 15, [150, 96, 56], 0.8); // foam swirl
// Cup handle: a ring of dots on the right side, so the warm sky shows through.
arcDots(838, 640, 34, 46, Math.PI * -0.55, Math.PI * 0.55, 11, CREAM_CUP, 1);
arcDots(838, 640, 34, 46, Math.PI * -0.4, Math.PI * 0.4, 6, [232, 214, 190], 0.6);
// Mustard band around the cup.
rect(652, 648, 832, 668, MUSTARD, 1);
// Robot fingers curled over the cup rim.
circle(706, 566, 12, TEAL, 1);
circle(730, 560, 12, TEAL, 1);
circle(754, 560, 12, TEAL, 1);

// ---------- steam: three lazy curls rising off the hot coffee ----------
// Each curl is a rising chain of fading dots that sways side to side.
for (let s = 0; s < 3; s++) {
  const bx = 706 + s * 36;
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const y = 566 - t * 118;
    const x = bx + Math.sin(t * 5.2 + s * 1.7) * 16 * t;
    const r = 9 - t * 3;
    circle(x, y, r, WHITE, 0.5 * (1 - t * 0.55));
  }
}

// ---------- coffee beans resting on the table ----------
// Two beans with their centre crease, plus a tiny floating heart of steam-love.
for (const [bx, by, rot] of [[300, 884, 0.5], [742, 900, -0.4]] as const) {
  ellipse(bx, by, 26, 18, COFFEE_DARK, 1, rot);
  ellipse(bx, by, 26, 18, COFFEE, 0.7, rot);
  ellipse(bx, by, 4, 14, COFFEE_DARK, 0.9, rot);
}
ellipse(660, 250, 16, 14, BLUSH, 1, -0.4);
ellipse(688, 250, 16, 14, BLUSH, 1, 0.4);
triangle(648, 258, 700, 258, 674, 286, BLUSH, 1);
circle(664, 244, 5, WHITE, 0.6);
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  const row = y * (1 + W * 3);
  raw[row] = 1; // Sub filter
  for (let x = 0; x < W; x++) {
    const s = (y * W + x) * 3;
    for (let ch = 0; ch < 3; ch++) {
      const prev = x === 0 ? 0 : img[s - 3 + ch];
      raw[row + 1 + x * 3 + ch] = (img[s + ch] - prev) & 0xff;
    }
  }
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // colour type RGB
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, "entry.png");
fs.writeFileSync(outPath, png);
console.log(`wrote ${outPath} (${png.length} bytes, ${W}x${H})`);
