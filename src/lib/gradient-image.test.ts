import { expect, test } from "vite-plus/test";
import type { Gradient } from "./gradient";
import { gradientSVG, validImageSize } from "./gradient-image";

const gradient: Gradient = {
  angle: 90,
  shape: "linear",
  colors: ["#abcd12", "#000000", "#abcd12"],
  text: "#fff",
  target: 4.5,
};

test("linear gradients follow CSS angles on non-square artboards", () => {
  const view = (angle: number) => gradientSVG({ ...gradient, angle }, 400, 200);
  expect(view(0)).toContain('x1="200" y1="200" x2="200" y2="0"');
  expect(view(90)).toContain('x1="0" y1="100" x2="400" y2="100"');
  expect(view(135)).toContain('x1="50" y1="-50" x2="350" y2="250"');
  expect(view(270)).toContain('x1="400" y1="100" x2="0" y2="100"');
  expect(view(360)).toBe(view(0));
  expect(view(45)).toContain('offset="0.5" stop-color="#000000"');
});

test("radial export reaches the farthest corner without exporting preview text", () => {
  const svg = gradientSVG({ ...gradient, shape: "radial" }, 600, 800);
  expect(svg).toContain("<radialGradient");
  expect(svg).toContain('cx="300" cy="400" r="500"');
  expect(svg.match(/stop-color="#abcd12"/g)).toHaveLength(2);
  expect(svg).not.toMatch(/<text|<image|#fff|script/);
});

test("limit bitmap memory and allow only literal six-digit colors", () => {
  expect(validImageSize(3840, 2160)).toBe(true);
  for (const [w, h] of [
    [0, 4],
    [NaN, 10],
    [20, 1.1],
    [4097, 1],
    [4096, 4096],
  ])
    expect(() => gradientSVG(gradient, w, h)).toThrow();
  expect(() =>
    gradientSVG({ ...gradient, colors: ["#abcdef", '#abcd12"/>'] }, 1024, 512),
  ).toThrow();
});
