import type { Hex } from "./accent";

export function hexPixel(r: number, g: number, b: number): Hex {
  return `#${[r, g, b].map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`;
}

// Bucket similar pixels, then prefer common colors that are far from existing swatches.
export function imagePalette(pixels: Uint8ClampedArray) {
  const bins = new Map<number, { r: number; g: number; b: number; count: number }>();
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3] < 240) continue;
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2];
    const key = (r >> 4) * 256 + (g >> 4) * 16 + (b >> 4);
    const bin = bins.get(key) ?? { r: 0, g: 0, b: 0, count: 0 };
    bin.r += r;
    bin.g += g;
    bin.b += b;
    bin.count++;
    bins.set(key, bin);
  }
  const colors = [...bins.values()].map(({ r, g, b, count }) => ({
    r: r / count,
    g: g / count,
    b: b / count,
    count,
    distance: Infinity,
  }));
  const selected: Hex[] = [];
  while (selected.length < 6 && colors.length) {
    const score = (c: (typeof colors)[number]) => Math.sqrt(c.count) * Math.min(c.distance, 24000);
    const best = colors.reduce((a, b) => (score(a) >= score(b) ? a : b));
    if (best.distance < 35 ** 2) break;
    selected.push(hexPixel(best.r, best.g, best.b));
    for (const c of colors)
      c.distance = Math.min(
        c.distance,
        (best.r - c.r) ** 2 + (best.g - c.g) ** 2 + (best.b - c.b) ** 2,
      );
  }
  return selected;
}

export function paletteCSS(colors: Hex[], background: Hex, foreground: Hex) {
  return [
    ":root {",
    "  --accent: " + background + ";",
    "  --accent-fg: " + foreground + ";",
    ...colors.map((hex, i) => "  --swatch-" + (i + 1) + ": " + hex + ";"),
    "}",
    "",
  ].join("\n");
}
