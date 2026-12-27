import { expect, test } from "vite-plus/test";
import { accentPair, accentCss, accents, parseHex } from "./accent";

test("hex codes expand shorthand and reject unsupported color formats", () => {
  expect(parseHex(" #aCd ")).toBe("#aaccdd");
  expect(parseHex("FFFFFF")).toBe("#ffffff");
  expect(parseHex("transparent")).toBeUndefined();
  expect(parseHex("#fff0")).toBeUndefined();
  expect(accentPair("default")).toBeNull();
});
test("the foreground is the more legible of white and black for each preset", () => {
  expect(accentPair("#000000")).toEqual({ color: "#000000", ink: "#ffffff", ratio: 21 });
  expect(accentPair("#ffffff")).toEqual({ color: "#ffffff", ink: "#000000", ratio: 21 });
  for (const color of Object.values(accents)) {
    if (!color) continue;
    const pair = accentPair(color)!;
    expect(pair.ratio).toBeGreaterThan(4.5);
    expect(accentCss(pair)).toContain("--primary-foreground: " + pair.ink + ";");
    expect(accentCss(pair)).toContain("--primary: " + color + ";");
  }
});
