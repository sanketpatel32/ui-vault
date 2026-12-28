type Size = { width: number; height: number };

export function diffIssue(before: Size, after: Size) {
  const { width, height } = before;
  if (width !== after.width || height !== after.height)
    return `Pixel comparison needs matching sizes. Before is ${width} × ${height}, after is ${after.width} × ${after.height}.`;
  if (width * height > 8_388_608 || width > 8192 || height > 8192)
    return "For pixel comparison, choose images up to 8 megapixels and 8,192 pixels per side.";
  return "";
}

// Reuse the first buffer for the result. A pixel counts once if any RGBA
// channel differs by more than the chosen tolerance, measured in 8-bit units.
export function markChanges(
  before: Uint8ClampedArray,
  after: Uint8ClampedArray,
  tolerance: number,
) {
  if (before.length !== after.length || before.length % 4) throw Error("Mismatched pixel data");
  let changed = 0;
  for (let i = 0; i < before.length; i += 4) {
    const different =
      Math.abs(before[i] - after[i]) > tolerance ||
      Math.abs(before[i + 1] - after[i + 1]) > tolerance ||
      Math.abs(before[i + 2] - after[i + 2]) > tolerance ||
      Math.abs(before[i + 3] - after[i + 3]) > tolerance;
    if (different) {
      changed++;
      before[i] = 255;
      before[i + 1] = 54;
      before[i + 2] = 147;
    } else {
      const shade =
        16 + ((before[i] + 2 * before[i + 1] + before[i + 2]) * before[i + 3]) / (4 * 255 * 3);
      before[i] = before[i + 1] = before[i + 2] = shade;
    }
    before[i + 3] = 255;
  }
  return changed;
}

export type DiffRequest = { before: File; after: File; tolerance: number };
export type DiffResult = { changed: number; png: Blob } | { error: string };
