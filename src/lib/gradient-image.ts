import type { Gradient } from "./gradient";

export function validImageSize(width: number, height: number) {
  return (
    [width, height].every((value) => Number.isInteger(value) && value > 0 && value <= 4096) &&
    width * height <= 8_388_608
  );
}

function rounded(value: number) {
  return Number(value.toFixed(6));
}

// CSS angles begin at the top and rotate clockwise. Project the rectangle
// onto that axis so opposite corners have the first and last stop colors.
export function gradientSVG({ colors, angle, shape }: Gradient, width: number, height: number) {
  if (
    !validImageSize(width, height) ||
    !Number.isFinite(angle) ||
    angle < 0 ||
    angle > 360 ||
    colors.length < 2 ||
    colors.length > 6 ||
    colors.some((c) => !/^#[0-9a-f]{6}$/i.test(c))
  )
    throw Error("Invalid gradient export");
  const x = width / 2,
    y = height / 2;
  const radians = (angle * Math.PI) / 180;
  const dx = Math.sin(radians),
    dy = -Math.cos(radians);
  const reach = Math.abs(dx) * x + Math.abs(dy) * y;
  const linear = shape === "linear";
  const id = [
    "paint",
    linear ? "linear" : "radial",
    linear ? angle % 360 : 0,
    width,
    height,
    ...colors.map((c) => c.slice(1)),
  ].join("-");
  const tag = linear ? "linearGradient" : "radialGradient";
  const geometry = linear
    ? `x1="${rounded(x - dx * reach)}" y1="${rounded(y - dy * reach)}" x2="${rounded(x + dx * reach)}" y2="${rounded(y + dy * reach)}"`
    : `cx="${x}" cy="${y}" r="${rounded(Math.hypot(x, y))}"`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    "  <defs>",
    `    <${tag} id="${id}" gradientUnits="userSpaceOnUse" ${geometry}>`,
    ...colors.map(
      (color, i) =>
        `      <stop offset="${rounded(i / (colors.length - 1))}" stop-color="${color}"/>`,
    ),
    `    </${tag}>`,
    "  </defs>",
    `  <rect width="100%" height="100%" fill="url(#${id})"/>`,
    "</svg>",
    "",
  ].join("\n");
}

export async function gradientPNG(settings: Gradient, width: number, height: number) {
  const image = new Image();
  image.src =
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(gradientSVG(settings, width, height));
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw Error("Canvas unavailable");
  context.drawImage(image, 0, 0);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error("PNG encoding failed"))),
      "image/png",
    ),
  );
}
