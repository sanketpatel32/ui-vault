import { expect, test } from "vite-plus/test";
import { contrast } from "./accent";
import {
  fitGradient,
  gradientCSS,
  gradientImage,
  gradientKey,
  lowestSample,
  readGradient,
  type Gradient,
} from "./gradient";

const base: Gradient = {
  shape: "linear",
  angle: 110,
  target: 4.5,
  colors: ["#ff0000", "#00ff00"],
  text: "#000000",
};

test("a gradient with passing endpoints can still fail between them", () => {
  for (const c of base.colors) expect(contrast(c, base.text)).toBeGreaterThan(4.5);
  const low = lowestSample(base);
  expect(low.ratio).toBeLessThan(4.5);
  expect(low.position).toBeGreaterThan(0);
  expect(low.position).toBeLessThan(100);
  expect(low.samples).toBe(33);
});

test("fit preserves stop order, angle and shape, and obtains the target on all samples", () => {
  for (const target of [3, 4.5, 7]) {
    const input: Gradient = {
      ...base,
      target,
      shape: "radial",
      colors: ["#ffffff", "#ff0000", "#000000", "#aaaaaa", "#000000"],
    };
    const fixed = fitGradient(input);
    expect(lowestSample(fixed).ratio).toBeGreaterThanOrEqual(target);
    expect(fixed.angle).toBe(input.angle);
    expect(fixed.shape).toBe(input.shape);
    expect(fixed.colors[2]).toEqual(fixed.colors[4]);
    expect(fixed.colors[2]).not.toEqual(fixed.colors[0]);
    expect(fitGradient(fixed)).toBe(fixed);
    expect(input.colors[0]).toBe("#ffffff");
  }
  expect(fitGradient({ ...base, colors: ["#111111", "#222222"] }).colors).toEqual([
    "#111111",
    "#222222",
  ]);
});

test("shared gradients restore all stops, including repeated colors, and only allow bounded settings", () => {
  const settings: Gradient = {
    ...base,
    angle: 360,
    colors: [...base.colors, ...base.colors, ...base.colors],
  };
  const valid = gradientKey(settings);
  expect(readGradient(valid)).toEqual(settings);
  expect(gradientCSS(settings)).toContain(gradientImage(settings));
  expect(gradientImage({ ...base, shape: "radial" })).toBe(
    "radial-gradient(circle farthest-corner at center, #ff0000, #00ff00)",
  );
  for (const invalid of [
    null,
    "",
    valid + ".aabbcc",
    valid.replace("360", "361"),
    valid.replace("45", "0"),
    valid + ";url(http://x)",
    "linear.0.45.ffffff.123456",
    "custom.0.45.ffffff.111111.222222",
  ])
    expect(readGradient(invalid)).toBeUndefined();
});
