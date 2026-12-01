import assert from "node:assert/strict";
import test from "node:test";
import { embedInk, identifyInk, inkLabel, lampPixels } from "./ink.ts";

function scene(w: number, h: number): Uint8Array {
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const n = ((x * 13 + y * 7) % 17) - 8;
      rgba[i] = 176 + n;
      rgba[i + 1] = 132 + ((x * 3 + y) % 11) - 5;
      rgba[i + 2] = 118 + ((y * 5) % 9);
      rgba[i + 3] = 255;
    }
  }
  return rgba;
}

function crop(src: Uint8Array, sw: number, x0: number, y0: number, w: number, h: number): Uint8Array {
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const from = ((y0 + y) * sw + x0) * 4;
    out.set(src.subarray(from, from + w * 4), y * w * 4);
  }
  return out;
}

const ada = { key: "ada", label: inkLabel("Ada Lorentz", "9c2e-aaaa") };
const marcus = { key: "marcus", label: inkLabel("Marcus Chen", "1111bbbb") };

test("lamp names the marked reader and ignores the other name", () => {
  const w = 320;
  const h = 200;
  const rgba = scene(w, h);
  embedInk(rgba, w, h, ada.label);
  const hit = identifyInk(rgba, w, h, [marcus, ada]);
  assert.equal(hit?.key, "ada");
  assert.ok((hit?.score ?? 0) > 2);
});

test("a crop still matches, because the grid phase is searched", () => {
  const w = 360;
  const h = 240;
  const rgba = scene(w, h);
  embedInk(rgba, w, h, ada.label);
  const cut = crop(rgba, w, 17, 23, 220, 150);
  const hit = identifyInk(cut, 220, 150, [ada, marcus]);
  assert.equal(hit?.key, "ada");
});

test("an unmarked picture is not confidently named", () => {
  const rgba = scene(240, 160);
  const hit = identifyInk(rgba, 240, 160, [ada, marcus]);
  assert.equal(hit, null);
});

test("the lamp turns letter pixels into the bright tail", () => {
  const w = 280;
  const h = 180;
  const rgba = scene(w, h);
  embedInk(rgba, w, h, ada.label);
  const lamp = lampPixels(rgba, w, h);
  let bright = 0;
  for (let i = 0; i < w * h; i++) if (lamp[i * 4] > 210) bright++;
  assert.ok(bright > w * h * 0.01, `bright pixels ${bright}`);
  assert.ok(bright < w * h * 0.35, `bright pixels ${bright}`);
});

test("jpeg round-trip still names the reader", async () => {
  const lib = (await import("jpeg-js")) as {
    encode: (img: { data: Uint8Array; width: number; height: number }, q: number) => { data: Uint8Array };
    decode: (buf: Uint8Array, opts?: { useTArray?: boolean }) => { data: Uint8Array; width: number; height: number };
  };
  const w = 400;
  const h = 260;
  const rgba = scene(w, h);
  embedInk(rgba, w, h, ada.label);
  const encoded = lib.encode({ data: rgba, width: w, height: h }, 75);
  const decoded = lib.decode(encoded.data, { useTArray: true });
  const hit = identifyInk(decoded.data, decoded.width, decoded.height, [marcus, ada]);
  assert.equal(hit?.key, "ada");
});
