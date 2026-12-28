import { categories, entries, sources } from "../src/data";
import { kits } from "../src/data/kits";
import { tools } from "../src/data/tools";
import { sections } from "../src/data/sections";

export interface StaticPage {
  path: string;
  title: string;
  description: string;
  image?: string;
}

// Only public registry records can contribute to the site. Private collection
// URLs still use the client-side fallback, which reads from the visitor's browser.
export function* staticPages(): Generator<StaticPage> {
  yield* sections;
  for (const tool of tools)
    yield {
      path: "tools/" + tool.id,
      title: tool.title,
      description: tool.detail,
      image: "covers/" + tool.id + ".webp",
    };
  for (const category of categories)
    yield { path: "c/" + category.slug, title: category.name, description: category.description };
  for (const source of sources)
    yield { path: "source/" + source.id, title: source.name, description: source.tagline };
  for (const kit of kits)
    yield { path: "kits/" + kit.slug, title: kit.name, description: kit.description };
  const names = new Map(sources.map((s) => [s.id, s.name]));
  for (const entry of entries) {
    const title = entry.name + " · " + names.get(entry.source);
    const page = {
      title,
      description: entry.description,
      image: entry.thumbnail ? "covers/" + entry.id + ".webp" : undefined,
    };
    yield { ...page, path: "component/" + entry.id };
    if (entry.previewKey)
      yield { ...page, path: "playground/" + entry.id, title: title + " · Playground" };
  }
}

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function pageHtml(template: string, page: StaticPage, base: URL) {
  const title = escapeHtml(page.title + " · UI Vault");
  const description = escapeHtml(page.description);
  let html = template
    .replace("<title>UI Vault</title>", () => "<title>" + title + "</title>")
    .replace(
      /(<meta\s+(?:name|property)="(?:(?:og|twitter):)?(description|title)"\s+content=")[^"]*"/g,
      (_, prefix, type) => prefix + (type === "title" ? title : description) + '"',
    );
  if (page.image) {
    const image = escapeHtml(new URL(page.image, base).href);
    html = html.replace(
      "</head>",
      () =>
        '<meta property="og:image" content="' +
        image +
        '" />\n' +
        '<meta name="twitter:image" content="' +
        image +
        '" />\n</head>',
    );
  }
  return html;
}
