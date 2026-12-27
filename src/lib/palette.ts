import { contrast, parseHex, type Hex } from "./accent";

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

export function readablePairs(palette: Hex[], threshold: number) {
  const colors = [...new Set(palette)];
  return colors
    .flatMap((bg, index) =>
      colors.slice(index + 1).map((fg) => ({ bg, fg, ratio: contrast(bg, fg) })),
    )
    .filter((p) => p.ratio >= threshold)
    .sort((a, b) => b.ratio - a.ratio);
}

// Mix toward black or white in 8-bit sRGB so the exported hex values are
// exactly the ones tested. Find the first passing step in either direction.
function tint(color: Hex, end: number, step: number) {
  const channel = (i: number) => {
    const value = parseInt(color.slice(i, i + 2), 16);
    return value + ((end - value) * step) / 255;
  };
  return hexPixel(channel(1), channel(3), channel(5));
}

export function contrastFixes(bg: Hex, fg: Hex, goal: number) {
  if (contrast(bg, fg) >= goal) return [];
  function suggest(change: "text" | "background" | "both") {
    const choices = [];
    for (const end of [0, 255]) {
      function pair(step: number) {
        const background = change === "text" ? bg : tint(bg, 255 - end, step);
        const text = change === "background" ? fg : tint(fg, end, step);
        return { change, bg: background, fg: text, ratio: contrast(background, text), step };
      }
      if (pair(255).ratio < goal) continue;
      let low = 0,
        high = 255;
      while (high - low > 1) {
        const mid = (high + low) >> 1;
        if (pair(mid).ratio >= goal) high = mid;
        else low = mid;
      }
      choices.push(pair(high));
    }
    return choices.sort((a, b) => a.step - b.step).slice(0, 1);
  }
  const single = [...suggest("text"), ...suggest("background")];
  return single.length ? single.sort((a, b) => a.step - b.step) : suggest("both");
}

export function paletteKey(background: Hex, foreground: Hex, colors: Hex[]) {
  return [background, foreground, ...colors.slice(0, 6)].map((color) => color.slice(1)).join(".");
}

export function readPalette(raw: string | null) {
  if (!raw || !/^[0-9a-f]{6}(?:\.[0-9a-f]{6}){1,7}$/i.test(raw)) return null;
  const [bg, fg, ...colors] = raw.split(".").map((value) => parseHex(value)!);
  return { bg, fg, colors: [...new Set(colors)] };
}
