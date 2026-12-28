import { test, expect } from "vite-plus/test";
import { diffIssue, markChanges } from "./pixel-diff";

test("pixel comparison takes matching dimensions only and bounds memory", () => {
  const size = { width: 3840, height: 2160 };
  expect(diffIssue(size, size)).toBe("");
  expect(diffIssue(size, { width: 2160, height: 3840 })).toMatch(/matching sizes/);
  for (const x of [
    { width: 4096, height: 4096 },
    { width: 8193, height: 1 },
  ])
    expect(diffIssue(x, x)).toMatch(/megapixels/);
});
test("a changed pixel is counted once for any channel and highlighted, including alpha", () => {
  const a = new Uint8ClampedArray([0, 0, 0, 255, 4, 5, 6, 255, 255, 255, 255, 255]);
  const b = new Uint8ClampedArray([1, 2, 3, 255, 4, 5, 6, 254, 255, 255, 255, 255]);
  expect(markChanges(a, b, 0)).toBe(2);
  expect([...a.slice(0, 8)]).toEqual([255, 54, 147, 255, 255, 54, 147, 255]);
  expect(a[8]).toBe(a[9]);
  expect(a[11]).toBe(255);
});
test("the boundary is inclusive for tolerance, and reversed inputs have the same count", () => {
  const a = new Uint8ClampedArray([5, 0, 0, 255, 0, 0, 16, 255]);
  const b = new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 10, 255]);
  expect(markChanges(a.slice(), b, 5)).toBe(1);
  expect(markChanges(b.slice(), a, 5)).toBe(1);
  expect(markChanges(a.slice(), b, 6)).toBe(0);
  expect(() => markChanges(a, b.slice(4), 0)).toThrow();
});
