import { svgPNG } from "./svg-png";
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

async function embedSample(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  ctx.drawImage(image, 0, 0);
  return canvas.toDataURL("image/png");
}

// The outer controls, dots and filename must never be part of an exported mockup.
// Use only the trusted frame SVG, with the same theme and screen mask as the demo.
export async function devicePNG(device: Device, frame: SVGSVGElement, src: string) {
  const clone = frame.cloneNode(true) as SVGSVGElement;
  const view = frame.viewBox.baseVal;
  const width = view.width * 2,
    height = view.height * 2;
  clone.removeAttribute("class");
  clone.removeAttribute("style");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  const originals = frame.querySelectorAll("[class]");
  clone.querySelectorAll("[class]").forEach((el, i) => {
    const style = getComputedStyle(originals[i]);
    for (const property of ["fill", "stroke", "stroke-width", "mix-blend-mode"]) {
      (el as SVGElement).style.setProperty(property, style.getPropertyValue(property));
    }
    el.removeAttribute("class");
  });

  const image =
    clone.querySelector("image") ?? document.createElementNS("http://www.w3.org/2000/svg", "image");
  if (device === "android") {
    image.setAttribute("width", String(view.width));
    image.setAttribute("height", String(view.height));
  } else {
    const phone = device === "iphone";
    image.setAttribute("x", phone ? "21.25" : "1");
    image.setAttribute("y", phone ? "19.25" : "52");
    image.setAttribute("width", phone ? "389.5" : "1200");
    image.setAttribute("height", phone ? "843.5" : "700");
    image.setAttribute("preserveAspectRatio", "xMidYMin slice");
    image.setAttribute("clip-path", phone ? "url(#roundedCorners)" : "url(#roundedBottom)");
    clone.prepend(image);
  }
  image.setAttribute(
    "href",
    src.startsWith("data:image/png;base64,") ? src : await embedSample(src),
  );
  return svgPNG(new XMLSerializer().serializeToString(clone), width, height);
}
