export function iconUrl(slug: string, base = "") {
  if (!/^[a-z0-9-]+$/.test(slug)) throw Error("Invalid icon name");
  return base + "itshover/" + slug + ".svg";
}

export async function loadIcon(
  slug: string,
  { signal, base }: { signal?: AbortSignal; base?: string } = {},
) {
  const response = await fetch(iconUrl(slug, base), { signal });
  if (!response.ok) throw Error("Icon unavailable");
  const text = await response.text();
  if (!text.includes("<svg ") || !text.trimEnd().endsWith("</svg>")) throw Error("Invalid SVG");
  return text;
}

export function customizeSvg(art: string, size: number, color: string) {
  return art
    .replace('width="48"', 'width="' + size + '"')
    .replace('height="48"', 'height="' + size + '"')
    .replaceAll("currentColor", color || "currentColor");
}
