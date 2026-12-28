export async function svgPNG(svg: string, width: number, height: number) {
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw Error("Canvas unavailable");
  context.drawImage(image, 0, 0);
  return canvasPNG(canvas);
}

export function canvasPNG(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error("PNG encoding failed"))),
      "image/png",
    ),
  );
}
