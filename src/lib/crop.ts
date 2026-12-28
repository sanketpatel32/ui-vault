import { canvasPNG } from "./svg-png";

export const cropSizes = [
  { name: "Avatar", width: 512, height: 512 },
  { name: "Square", width: 1080, height: 1080 },
  { name: "Social card", width: 1200, height: 630 },
  { name: "Wide", width: 1600, height: 900 },
  { name: "Portrait", width: 1080, height: 1350 },
] as const;

export type CropArea = { x: number; y: number; width: number; height: number };

export function cropPNG(image: HTMLImageElement, area: CropArea, size: (typeof cropSizes)[number]) {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  if (size.name === "Avatar") {
    const radius = canvas.width / 2;
    ctx.arc(radius, radius, radius, 0, Math.PI * 2);
    ctx.clip();
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
  return canvasPNG(canvas);
}
