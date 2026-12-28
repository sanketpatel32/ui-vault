export const screens = {
  iphone: { width: 390, height: 844 },
  android: { width: 360, height: 800 },
  safari: { width: 1200, height: 700 },
};
export type Device = keyof typeof screens;
export type Placement = "fit" | "start" | "center" | "end";

export function screenPlacement(device: Device, width: number, height: number, mode: Placement) {
  const box = screens[device];
  const scale = (mode === "fit" ? Math.min : Math.max)(box.width / width, box.height / height);
  const w = width * scale;
  const h = height * scale;
  const align = mode === "start" ? 0 : mode === "end" ? 1 : 0.5;
  return { x: (box.width - w) * align, y: (box.height - h) * align, width: w, height: h };
}

// The Android SVG masks a 360 × 800 screen inside its full 380 × 830 image.
export function prepareScreen(device: Device, image: HTMLImageElement, mode: Placement) {
  const canvas = document.createElement("canvas");
  const box = screens[device];
  const android = device === "android";
  canvas.width = (android ? 380 : box.width) * 2;
  canvas.height = (android ? 830 : box.height) * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Couldn’t prepare the screen.");
  ctx.fillStyle = "#101114";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(2, 2);
  if (android) ctx.translate(9, 14);
  const dest = screenPlacement(device, image.naturalWidth, image.naturalHeight, mode);
  ctx.drawImage(image, dest.x, dest.y, dest.width, dest.height);
  return canvas.toDataURL("image/png");
}
