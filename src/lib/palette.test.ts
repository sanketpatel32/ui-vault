import { expect, test } from "vite-plus/test";
import { contrast } from "./accent";
import { imagePalette, hexPixel, paletteCSS } from "./palette";
import { paletteKey, readPalette, readablePairs } from "./palette";

test("palette discards transparent pixels, groups near-colors and retains distinct accents", () => {
  const pixels = new Uint8ClampedArray([
    10, 10, 10, 255, 12, 12, 12, 255, 250, 40, 50, 255, 10, 0, 180, 0,
  ]);
  expect(imagePalette(pixels)).toEqual(["#0b0b0b", "#fa2832"]);
  expect(imagePalette(new Uint8ClampedArray([0, 0, 0, 0]))).toEqual([]);
  expect(hexPixel(0, 10, 255)).toBe("#000aff");
});

test("contrast checks use unrounded sRGB ratios", () => {
  expect(contrast("#ffffff", "#000000")).toBe(21);
  expect(contrast("#12ab34", "#12ab34")).toBe(1);
  expect(contrast("#767676", "#ffffff")).toBeGreaterThan(4.5);
  expect(contrast("#ffffff", "#777777")).toBeLessThan(4.5);
  expect(contrast("#123456", "#fafafa")).toBe(contrast("#fafafa", "#123456"));
});

test("CSS includes the chosen combination and all swatches in display order", () => {
  expect(paletteCSS(["#aceeca", "#333333"], "#aceeca", "#000000")).toBe(
    ":root {\n  --accent: #aceeca;\n  --accent-fg: #000000;\n  --swatch-1: #aceeca;\n  --swatch-2: #333333;\n}\n",
  );
});

test("readable pairs exclude reverse duplicates and compare exact ratios", () => {
  const list = readablePairs(["#000000", "#777777", "#ffffff", "#777777"], 4.5);
  expect(list.map((row) => [row.bg, row.fg])).toEqual([
    ["#000000", "#ffffff"],
    ["#000000", "#777777"],
  ]);
  expect(readablePairs(["#ffffff", "#777777"], 3)).toHaveLength(1);
  expect(readablePairs(["#ffffff", "#777777"], 4.5)).toEqual([]);
});

test("a palette link only restores bounded hex colors and preserves the selected pair", () => {
  const key = paletteKey("#010101", "#ffffff", ["#abcd00", "#013248"]);
  expect(key).toBe("010101.ffffff.abcd00.013248");
  expect(readPalette(key)).toEqual({
    bg: "#010101",
    fg: "#ffffff",
    colors: ["#abcd00", "#013248"],
  });
  for (const bad of [
    null,
    "",
    "bad.color",
    "#fff.000000",
    "ff0011.012345.https://example.org",
    "ffffff.".repeat(8) + "ffffff",
  ])
    expect(readPalette(bad)).toBeNull();
});
