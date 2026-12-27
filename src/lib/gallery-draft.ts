import { maxPhotos, type GallerySpec } from "./gallery";

const format = "ui-vault-gallery";
const limit = 64 * 1024 * 1024;
const sizeError = "This draft exceeds 64 MB. Use fewer or smaller images.";

export function galleryDraft({ title, fit, shape, slides }: GallerySpec) {
  if (!slides.length || slides.length > maxPhotos)
    throw Error("Choose 1 to 12 images for the draft.");
  const draft = JSON.stringify({
    format,
    version: 1,
    title,
    fit,
    shape,
    slides: slides.map(({ alt, caption, src }) => ({ alt, caption, src })),
  });
  if (new Blob([draft]).size > limit) throw Error(sizeError);
  return draft;
}

// Read only JSON. A previous TSX export is never executed or imported.
function readSettings(text: string): unknown {
  const source = text.trim();
  if (source.startsWith("{")) {
    const value: unknown = JSON.parse(source);
    if (
      value &&
      typeof value === "object" &&
      "format" in value &&
      value.format === format &&
      "version" in value &&
      value.version === 1
    )
      return value;
  } else {
    const start = "const settings: Props = ";
    const end = ";\n\nexport default function MyGallery()";
    const file = source.replaceAll("\r\n", "\n");
    const a = file.indexOf(start),
      b = file.lastIndexOf(end);
    if (a >= 0 && b > a) return JSON.parse(file.slice(a + start.length, b));
  }
  throw Error("Choose a Gallery Studio draft or an exported MyGallery.tsx.");
}

function field(text: unknown, max: number): text is string {
  return typeof text === "string" && text.length <= max;
}

export function parseGallery(text: string, samples: GallerySpec["slides"]): GallerySpec {
  const value = readSettings(text);
  if (
    !value ||
    typeof value !== "object" ||
    !("title" in value) ||
    !field(value.title, 80) ||
    !("fit" in value) ||
    (value.fit !== "contain" && value.fit !== "cover") ||
    !("shape" in value) ||
    (value.shape !== "portrait" && value.shape !== "wide" && value.shape !== "square") ||
    !("slides" in value) ||
    !Array.isArray(value.slides) ||
    !value.slides.length ||
    value.slides.length > maxPhotos
  )
    throw Error("Invalid gallery settings or image count.");
  const slides = value.slides.map((row: unknown, index) => {
    if (
      !row ||
      typeof row !== "object" ||
      !("alt" in row) ||
      !field(row.alt, 300) ||
      !("caption" in row) ||
      !field(row.caption, 160) ||
      !("src" in row) ||
      !field(row.src, 24 * 1024 * 1024) ||
      !(
        samples.some((s) => s.src === row.src) ||
        /^data:image\/(?:webp|png);base64,[a-zA-Z0-9+/]+={0,2}$/.test(row.src)
      )
    )
      throw Error(
        "Invalid image or text at position " +
          (index + 1) +
          ". Only embedded photos and built-in samples are supported.",
      );
    return { alt: row.alt, caption: row.caption, src: row.src };
  });
  return { title: value.title, fit: value.fit, shape: value.shape, slides };
}

export async function openGallery(file: File, samples: GallerySpec["slides"]) {
  if (file.size > limit) throw Error(sizeError);
  const spec = parseGallery(await file.text(), samples);
  // Decode each embedded raster before replacing the active gallery. Retain the
  // original pixels without another lossy WebP conversion on each round trip.
  for (const [i, slide] of spec.slides.entries()) {
    if (samples.some((s) => s.src === slide.src)) continue;
    const image = new Image();
    image.src = slide.src;
    const invalid = "Image " + (i + 1) + " is damaged or exceeds 2,048 px.";
    try {
      await image.decode();
    } catch {
      throw Error(invalid);
    }
    if (
      !image.naturalWidth ||
      !image.naturalHeight ||
      Math.max(image.naturalWidth, image.naturalHeight) > 2048
    )
      throw Error(invalid);
  }
  return spec;
}
