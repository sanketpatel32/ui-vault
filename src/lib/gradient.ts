import { contrast, type Hex } from "./accent";
import { hexPixel } from "./palette";

export type Gradient = {
  shape: "linear" | "radial";
  angle: number;
  colors: Hex[];
  text: Hex;
  target: number;
};

export function gradientImage({ shape, angle, colors }: Gradient) {
  const start =
    shape === "linear"
      ? "linear-gradient(" + angle + "deg"
      : "radial-gradient(circle farthest-corner at center";
  return start + ", " + colors.join(", ") + ")";
}

export function gradientCSS(settings: Gradient) {
  return [
    ".gradient {",
    "  color: " + settings.text + ";",
    "  background-color: " + settings.colors[0] + ";",
    "  background-image: " + gradientImage(settings) + ";",
    "}",
    "",
  ].join("\n");
}

export function gradientKey({ shape, angle, target, text, colors }: Gradient) {
  return [shape, angle, target * 10, text.slice(1), ...colors.map((color) => color.slice(1))].join(
    ".",
  );
}

export function readGradient(key: string | null): Gradient | undefined {
  if (!key || !/^(linear|radial)\.\d{1,3}\.(30|45|70)(?:\.[0-9a-f]{6}){3,7}$/.test(key)) return;
  const [shape, angle, target, text, ...colors] = key.split(".");
  if (Number(angle) > 360) return;
  return {
    shape: shape === "linear" ? "linear" : "radial",
    angle: Number(angle),
    target: Number(target) / 10,
    text: ("#" + text) as Hex,
    colors: colors.map((value) => ("#" + value) as Hex),
  };
}

function blend(a: Hex, b: Hex, t: number) {
  function channel(at: number) {
    return parseInt(a.slice(at, at + 2), 16) * (1 - t) + parseInt(b.slice(at, at + 2), 16) * t;
  }
  return hexPixel(channel(1), channel(3), channel(5));
}

// Include every stop, plus intermediate sRGB samples. A low point can sit
// between two endpoints even when both endpoint checks succeed.
export function lowestSample({ colors, text }: Gradient) {
  const steps = 32;
  const intervals = (colors.length - 1) * steps;
  let ratio = Infinity;
  let position = 0;
  for (let i = 0; i <= intervals; i++) {
    const index = Math.min(colors.length - 2, Math.floor(i / steps));
    const candidate = contrast(text, blend(colors[index], colors[index + 1], i / steps - index));
    if (candidate < ratio) {
      ratio = candidate;
      position = Math.round((100 * i) / intervals);
    }
  }
  return { ratio, position, samples: intervals + 1 };
}

// Each channel is monotone as it approaches white (for black text) or black
// (for white text). Pick the smaller of the two whole-gradient adjustments.
export function fitGradient(settings: Gradient) {
  if (lowestSample(settings).ratio >= settings.target) return settings;
  function fit(text: Hex, toward: Hex) {
    const at = (step: number) => ({
      ...settings,
      text,
      colors: settings.colors.map((c) => blend(c, toward, step / 100)),
    });
    let low = 0,
      high = 100;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (lowestSample(at(mid)).ratio >= settings.target) high = mid;
      else low = mid + 1;
    }
    return { amount: low, gradient: at(low) };
  }
  const light = fit("#000000", "#ffffff");
  const dark = fit("#ffffff", "#000000");
  return light.amount <= dark.amount ? light.gradient : dark.gradient;
}
