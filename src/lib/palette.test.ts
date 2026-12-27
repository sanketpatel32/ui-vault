import { expect, test } from "vite-plus/test";
import { contrast } from "./accent";
import { imagePalette, hexPixel, paletteCSS } from "./palette";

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
