import { strToU8, zipSync, type Zippable } from "fflate";
import { customizeSvg, iconUrl, loadIcon } from "./icon-svg";

export interface PackSettings {
  size: number;
  color: string;
}

function asSymbol(slug: string, svg: string) {
  const source = svg.match(/<svg\s+([^>]+)>([\s\S]*)<\/svg>\s*$/);
  if (!source) throw Error("Invalid SVG for " + slug);
  const attributes = source[1].replace(/(?:^|\s)(?:width|height|xmlns|class)="[^"]*"/g, "").trim();
  return '<symbol id="itshover-' + slug + '" ' + attributes + ">" + source[2] + "</symbol>";
}

export function buildPack(icons: Map<string, string>, license: string, settings: PackSettings) {
  const { size, color } = settings;
  if (
    !icons.size ||
    !Number.isInteger(size) ||
    size < 12 ||
    size > 128 ||
    (color && !/^#[\da-f]{6}$/i.test(color))
  )
    throw Error("Invalid icon settings");
  if (!license.includes("Apache License") || !license.includes("Version 2.0"))
    throw Error("Missing icon license");
  const files: Zippable = {};
  const symbols: string[] = [];
  const index: string[] = [];
  for (const [slug, text] of icons) {
    iconUrl(slug);
    const svg = customizeSvg(text, size, color);
    if (!svg.includes("Apache-2.0")) throw Error("Missing attribution");
    files["icons/" + slug + ".svg"] = strToU8(svg);
    symbols.push(asSymbol(slug, svg));
    index.push("- " + slug + ".svg · #itshover-" + slug);
  }
  const first = icons.keys().next().value!;
  const sprite = [
    "<!-- Static icons from Its Hover · https://github.com/itshover/itshover · Apache-2.0 · see LICENSE.txt -->",
    '<svg xmlns="http://www.w3.org/2000/svg">',
    ...symbols,
    "</svg>",
  ].join("\n");
  const guide = [
    "# Its Hover icons",
    "",
    "Static SVGs from [Its Hover](https://github.com/itshover/itshover), packaged by UI Vault. Keep LICENSE.txt with this set.",
    "",
    "## Individual files",
    "",
    "Use the SVGs directly from the icons folder. They are sized to " +
      size +
      " pixels." +
      (color ? "" : " For inherited color, inline the SVG markup or use the sprite."),
    "",
    "## Sprite",
    "",
    "Serve sprite.svg from the same origin as your page. Use a symbol ID from the list below.",
    "",
    "```html",
    '<svg width="' + size + '" height="' + size + '" aria-hidden="true">',
    '  <use href="./sprite.svg#itshover-' + first + '"></use>',
    "</svg>",
    "```",
    "",
    "Give the surrounding control an accessible name if it contains only an icon.",
    "",
    "## Files and symbol IDs",
    "",
    ...index,
    "",
  ];
  files["sprite.svg"] = strToU8(sprite);
  files["README.md"] = strToU8(guide.join("\n"));
  files["LICENSE.txt"] = strToU8(license);
  return zipSync(files, { level: 6 });
}

export async function createIconPack(slugs: string[], settings: PackSettings, signal: AbortSignal) {
  const base = import.meta.env.BASE_URL;
  const response = await fetch(base + "itshover/LICENSE.txt", { signal });
  if (!response.ok) throw Error("License unavailable");
  const license = await response.text();
  const unique = [...new Set(slugs)];
  const icons = new Map<string, string>();
  for (let i = 0; i < unique.length; i += 8) {
    const group = unique.slice(i, i + 8);
    const images = await Promise.all(group.map((slug) => loadIcon(slug, { base, signal })));
    group.forEach((slug, j) => icons.set(slug, images[j]));
  }
  return buildPack(icons, license, settings);
}
