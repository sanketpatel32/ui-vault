import type { sampleGallery } from "@/showcase/embla/thumbnail-gallery/preview";

export type GallerySpec = typeof sampleGallery;
export const maxPhotos = 12;

export function galleryIssue(slides: GallerySpec["slides"]) {
  if (!slides.length) return "Add an image to start your gallery.";
  if (slides.length > maxPhotos) return "Use up to " + maxPhotos + " images.";
  const missing = slides.findIndex((slide) => !slide.alt.trim());
  if (missing !== -1)
    return (
      "Add alt text for image " +
      (missing + 1) +
      " to export TSX or ZIP. You can still save a draft."
    );
  return "";
}

export function movePhoto<T>(photos: T[], index: number, delta: -1 | 1) {
  const target = index + delta;
  if (index < 0 || index >= photos.length || target < 0 || target >= photos.length) return photos;
  const next = photos.slice();
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function scaledSize(width: number, height: number) {
  const scale = Math.min(1, 2048 / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export async function decodePhoto(file: File) {
  if (!["image/png", "image/webp", "image/jpeg"].includes(file.type))
    throw Error("Choose a PNG, JPEG or WebP image.");
  if (file.size > 12 * 1024 * 1024) throw Error("Choose a file under 12 MB.");
  return createImageBitmap(file).catch(() => {
    throw Error("This image could not be decoded.");
  });
}

// Decode a local raster and write only its pixels. File paths and camera metadata
// are never used to generate an asset name or included in the gallery settings.
export async function processPhoto(file: File) {
  const bitmap = await decodePhoto(file);
  try {
    const canvas = document.createElement("canvas");
    const { width, height } = scaledSize(bitmap.width, bitmap.height);
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("This browser could not prepare the image.");
    ctx.drawImage(bitmap, 0, 0, width, height);
    const url = canvas.toDataURL("image/webp", 0.88);
    if (!/^data:image\/(webp|png);base64,/.test(url)) throw Error("Try a smaller image.");
    return url;
  } finally {
    bitmap.close();
  }
}

export function gallerySource(template: string, gallery: GallerySpec) {
  const cut = template.indexOf("const samples = [");
  if (cut < 0) throw Error("Gallery template missing.");
  const issue = galleryIssue(gallery.slides);
  if (issue) throw Error(issue);
  const { title, fit, shape, slides } = gallery;
  const settings = {
    title,
    fit,
    shape,
    slides: slides.map(({ src, caption, alt }) => ({ src, caption, alt })),
  };
  const json = JSON.stringify(settings, null, 2)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e");
  return (
    template.slice(0, cut) +
    "const settings: Props = " +
    json +
    ";\n\nexport default function MyGallery(){\n  return <Gallery {...settings} />;\n}\n"
  );
}

export function galleryAssets(gallery: GallerySpec) {
  const assets: Record<string, Uint8Array> = {};
  const slides = gallery.slides.map((slide, index) => {
    // The built-in illustrations are generated SVG data URLs. Keep them inline.
    if (slide.src.startsWith("data:image/svg+xml,")) return slide;
    const match = /^data:image\/(png|webp);base64,/.exec(slide.src);
    if (!match) throw Error("Gallery images must be local.");
    const filename = "gallery/slide-" + (index + 1) + "." + match[1];
    assets["public/" + filename] = Uint8Array.from(atob(slide.src.slice(match[0].length)), (c) =>
      c.charCodeAt(0),
    );
    return { ...slide, src: "./" + filename };
  });
  return { assets, settings: { ...gallery, slides } };
}
