// Lamp ink. Each reader's name is a slight, mean-neutral lift in the blue
// channel, tiled on a fixed grid. It does not change the lightness of the
// picture enough to read. `lampPixels` high-passes that blue bias so the
// letters surface. `identifyInk` scores the same bias against known names,
// including when the picture was cropped (the grid phase is searched).

export const INK_SCALE = 5;
export const INK_AMP = 4;
export const INK_MATCH = 1.6;
const INK_SURE = 2.4;
const CELL_W = 6;
const ROW_H = 11;
const DOT = "\u00B7";

const RAW: Record<string, string> = {
  A: "01110,10001,10001,11111,10001,10001,10001",
  B: "11110,10001,10001,11110,10001,10001,11110",
  C: "01110,10001,10000,10000,10000,10001,01110",
  D: "11110,10001,10001,10001,10001,10001,11110",
  E: "11111,10000,10000,11110,10000,10000,11111",
  F: "11111,10000,10000,11110,10000,10000,10000",
  G: "01110,10001,10000,10111,10001,10001,01110",
  H: "10001,10001,10001,11111,10001,10001,10001",
  I: "01110,00100,00100,00100,00100,00100,01110",
  J: "00111,00010,00010,00010,10010,10010,01100",
  K: "10001,10010,10100,11000,10100,10010,10001",
  L: "10000,10000,10000,10000,10000,10000,11111",
  M: "10001,11011,10101,10101,10001,10001,10001",
  N: "10001,11001,10101,10011,10001,10001,10001",
  O: "01110,10001,10001,10001,10001,10001,01110",
  P: "11110,10001,10001,11110,10000,10000,10000",
  Q: "01110,10001,10001,10001,10101,10010,01101",
  R: "11110,10001,10001,11110,10100,10010,10001",
  S: "01111,10000,10000,01110,00001,00001,11110",
  T: "11111,00100,00100,00100,00100,00100,00100",
  U: "10001,10001,10001,10001,10001,10001,01110",
  V: "10001,10001,10001,10001,10001,01010,00100",
  W: "10001,10001,10001,10101,10101,11011,10001",
  X: "10001,10001,01010,00100,01010,10001,10001",
  Y: "10001,10001,01010,00100,00100,00100,00100",
  Z: "11111,00001,00010,00100,01000,10000,11111",
  "0": "01110,10001,10011,10101,11001,10001,01110",
  "1": "00100,01100,00100,00100,00100,00100,01110",
  "2": "01110,10001,00001,00010,00100,01000,11111",
  "3": "01110,10001,00001,00110,00001,10001,01110",
  "4": "00010,00110,01010,10010,11111,00010,00010",
  "5": "11111,10000,11110,00001,00001,10001,01110",
  "6": "00110,01000,10000,11110,10001,10001,01110",
  "7": "11111,00001,00010,00100,01000,01000,01000",
  "8": "01110,10001,10001,01110,10001,10001,01110",
  "9": "01110,10001,10001,01111,00001,00010,01100",
  " ": "00000,00000,00000,00000,00000,00000,00000",
  [DOT]: "00000,00000,00000,01110,01110,00000,00000",
};

const FONT: Record<string, number[]> = {};
for (const [ch, pattern] of Object.entries(RAW)) {
  FONT[ch] = pattern.split(",").map((row) => Number.parseInt(row, 2));
}

export type InkCandidate = { key: string; label: string };
export type InkHit = InkCandidate & { score: number };

type Rgba = { [index: number]: number; length: number };

export function inkLabel(name: string, id: string): string {
  const folded = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  const words = folded
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim()
    .slice(0, 18)
    .trim();
  const code = id.replace(/[^0-9a-fA-F]/g, "").toUpperCase().slice(0, 4).padEnd(4, "0");
  return `${words || "READER"} ${DOT} ${code}`;
}

export function cellOn(label: string, cx: number, cy: number): boolean {
  if (!label) return false;
  const periodX = label.length * CELL_W;
  const periodY = ROW_H;
  let x = cx % periodX;
  if (x < 0) x += periodX;
  let y = cy % periodY;
  if (y < 0) y += periodY;
  if (y >= 7) return false;
  const col = x % CELL_W;
  if (col >= 5) return false;
  const glyph = FONT[label[(x / CELL_W) | 0]] ?? FONT[" "];
  return (glyph[y] & (1 << (4 - col))) !== 0;
}

function clampByte(n: number): number {
  if (n < 0) return 0;
  if (n > 255) return 255;
  return Math.round(n);
}

/** Move blue relative to red/green by `delta`, even if a channel is already pegged. */
function shiftSignal(r: number, g: number, b: number, delta: number): [number, number, number] {
  if (delta >= 0) {
    const room = 255 - b;
    if (delta <= room) return [r, g, clampByte(b + delta)];
    const rest = delta - room;
    return [clampByte(r - rest), clampByte(g - rest), 255];
  }
  const down = -delta;
  if (down <= b) return [r, g, clampByte(b + delta)];
  const rest = down - b;
  return [clampByte(r + rest), clampByte(g + rest), 0];
}

export function embedInk(rgba: Rgba, w: number, h: number, label: string): void {
  if (!label || w < 8 || h < 8) return;
  const scale = INK_SCALE;
  const gridW = Math.ceil(w / scale);
  const gridH = Math.ceil(h / scale);
  let onCells = 0;
  for (let cy = 0; cy < gridH; cy++) {
    for (let cx = 0; cx < gridW; cx++) if (cellOn(label, cx, cy)) onCells++;
  }
  const frac = onCells / (gridW * gridH);
  const lift = INK_AMP * (1 - frac);
  const sink = INK_AMP * frac;

  for (let y = 0; y < h; y++) {
    const cy = (y / scale) | 0;
    for (let x = 0; x < w; x++) {
      const cx = (x / scale) | 0;
      const delta = cellOn(label, cx, cy) ? lift : -sink;
      const o = (y * w + x) * 4;
      const next = shiftSignal(rgba[o], rgba[o + 1], rgba[o + 2], delta);
      rgba[o] = next[0];
      rgba[o + 1] = next[1];
      rgba[o + 2] = next[2];
    }
  }
}

export function biasGrid(
  rgba: Rgba,
  w: number,
  h: number,
): { grid: Float32Array; gridW: number; gridH: number } {
  const scale = INK_SCALE;
  const gridW = Math.ceil(w / scale);
  const gridH = Math.ceil(h / scale);
  const sum = new Float32Array(gridW * gridH);
  const count = new Uint16Array(gridW * gridH);
  for (let y = 0; y < h; y++) {
    const cy = (y / scale) | 0;
    for (let x = 0; x < w; x++) {
      const cx = (x / scale) | 0;
      const o = (y * w + x) * 4;
      const idx = cy * gridW + cx;
      sum[idx] += rgba[o + 2] - (rgba[o] + rgba[o + 1]) * 0.5;
      count[idx]++;
    }
  }
  for (let i = 0; i < sum.length; i++) if (count[i]) sum[i] /= count[i];
  return { grid: sum, gridW, gridH };
}

function scorePhase(
  grid: Float32Array,
  gridW: number,
  gridH: number,
  label: string,
  ox: number,
  oy: number,
  stride: number,
): number {
  let onSum = 0;
  let onN = 0;
  let offSum = 0;
  let offN = 0;
  for (let cy = 0; cy < gridH; cy += stride) {
    const row = cy * gridW;
    for (let cx = 0; cx < gridW; cx += stride) {
      const v = grid[row + cx];
      if (cellOn(label, cx + ox, cy + oy)) {
        onSum += v;
        onN++;
      } else {
        offSum += v;
        offN++;
      }
    }
  }
  if (onN < 8 || offN < 8) return 0;
  return onSum / onN - offSum / offN;
}

function searchStride(gridW: number, gridH: number, periodX: number, periodY: number): number {
  let stride = 1;
  const cells = gridW * gridH;
  const phases = periodX * periodY;
  while (stride < 8 && (cells / (stride * stride)) * phases > 4_000_000) stride++;
  return stride;
}

export function identifyInk(rgba: Rgba, w: number, h: number, candidates: InkCandidate[]): InkHit | null {
  if (w < 16 || h < 16 || candidates.length === 0) return null;
  const { grid, gridW, gridH } = biasGrid(rgba, w, h);
  const phase0 = candidates
    .map((c) => ({ ...c, score: scorePhase(grid, gridW, gridH, c.label, 0, 0, 1) }))
    .sort((a, b) => b.score - a.score);
  const top = phase0[0];
  if (top && top.score >= INK_SURE && (phase0[1] == null || top.score - phase0[1].score > 1.2)) {
    return top;
  }

  let best: InkHit | null = top ?? null;
  for (const c of candidates) {
    const periodX = Math.max(1, c.label.length * CELL_W);
    const periodY = ROW_H;
    const stride = searchStride(gridW, gridH, periodX, periodY);
    for (let oy = 0; oy < periodY; oy++) {
      for (let ox = 0; ox < periodX; ox++) {
        const score = scorePhase(grid, gridW, gridH, c.label, ox, oy, stride);
        if (!best || score > best.score) best = { key: c.key, label: c.label, score };
      }
    }
  }
  if (!best || best.score < INK_MATCH) return null;
  return best;
}

function boxBlur(src: Float32Array, w: number, h: number, radius: number): Float32Array {
  const r = Math.max(0, radius | 0);
  if (r === 0) return src.slice();
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  const win = r * 2 + 1;
  for (let y = 0; y < h; y++) {
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += src[y * w + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = sum / win;
      const removeX = x - r;
      const addX = x + r + 1;
      sum -= src[y * w + (removeX < 0 ? 0 : removeX)];
      sum += src[y * w + (addX >= w ? w - 1 : addX)];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / win;
      const removeY = y - r;
      const addY = y + r + 1;
      sum -= tmp[(removeY < 0 ? 0 : removeY) * w + x];
      sum += tmp[(addY >= h ? h - 1 : addY) * w + x];
    }
  }
  return out;
}

/** The lamp. High-pass the blue-versus-red/green bias and stretch it into amber. */
export function lampPixels(rgba: Rgba, w: number, h: number): Uint8ClampedArray {
  const n = w * h;
  const signal = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    signal[i] = rgba[o + 2] - (rgba[o] + rgba[o + 1]) * 0.5;
  }
  const blur = boxBlur(signal, w, h, INK_SCALE * 3);
  const delta = new Float32Array(n);
  for (let i = 0; i < n; i++) delta[i] = signal[i] - blur[i];

  const sample: number[] = [];
  const step = Math.max(1, Math.floor(n / 4000));
  for (let i = 0; i < n; i += step) sample.push(delta[i]);
  sample.sort((a, b) => a - b);
  const lo = sample[Math.floor(sample.length * 0.08)] ?? 0;
  const hi = sample[Math.max(0, Math.floor(sample.length * 0.995) - 1)] ?? 1;
  const span = hi - lo || 1;
  const out = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const t = (delta[i] - lo) / span;
    const g = t <= 0 ? 0 : t >= 1 ? 255 : Math.round(t * 255);
    const o = i * 4;
    out[o] = g;
    out[o + 1] = Math.round(g * 0.78);
    out[o + 2] = Math.round(g * 0.42);
    out[o + 3] = 255;
  }
  return out;
}
