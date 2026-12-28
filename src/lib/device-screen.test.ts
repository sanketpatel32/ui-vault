import { expect, test } from "vite-plus/test";
import { screenPlacement, screens, type Device } from "./device-screen";

test("every fitted screenshot is centered, proportionate and inside its screen", () => {
  for (const device of Object.keys(screens) as Device[]) {
    const box = screens[device];
    for (const [width, height] of [
      [1024, 300],
      [200, 1600],
      [400, 400],
    ]) {
      const dest = screenPlacement(device, width, height, "fit");
      expect(dest.x * 2 + dest.width).toBeCloseTo(box.width);
      expect(dest.y * 2 + dest.height).toBeCloseTo(box.height);
      expect(dest.width / dest.height).toBeCloseTo(width / height);
      expect(Math.min(dest.x, dest.y)).toBeCloseTo(0);
    }
  }
});
test("cropping aligns to either end of wide or tall screenshots", () => {
  const left = screenPlacement("iphone", 1200, 844, "start");
  expect(left).toEqual({ x: -0, y: 0, width: 1200, height: 844 });
  expect(screenPlacement("iphone", 1200, 844, "end").x).toBe(-810);
  expect(screenPlacement("safari", 1200, 1800, "center").y).toBe(-550);
  expect(screenPlacement("safari", 1200, 1800, "end").y).toBe(-1100);
});
