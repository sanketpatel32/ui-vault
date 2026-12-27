import { readFileSync } from "node:fs";
import { expect, test } from "vite-plus/test";
import { entries } from "../src/data";
import { pageHtml, staticPages } from "./static-pages";

const template = readFileSync("index.html", "utf8");
const base = new URL("https://example.com/ui-vault/");
const pages = [...staticPages()];

test("direct links cover the catalog, tools and only available playgrounds", () => {
  const paths = new Set(pages.map((page) => page.path));
  expect(paths.size).toBe(pages.length);
  expect(
    pages.every((page) => page.title && page.title !== "Page not found" && page.description),
  ).toBe(true);
  for (const path of [
    "colors",
    "charts",
    "libraries/compare",
    "libraries/match",
    "kits/checkout",
    "source/baseui",
  ])
    expect(paths.has(path)).toBe(true);
  expect(pages.some((page) => page.path.startsWith("collections/"))).toBe(false);
  expect(
    entries.every(
      (entry) =>
        paths.has("component/" + entry.id) &&
        paths.has("playground/" + entry.id) === !!entry.previewKey,
    ),
  ).toBe(true);
});

test("link previews include the source and an absolute cover URL when available", () => {
  const page = pages.find((item) => item.path === "component/shadcn-button")!;
  const html = pageHtml(template, page, base);
  expect(html).toContain("<title>Button · shadcn/ui · UI Vault</title>");
  expect(html).toContain(
    'property="og:image" content="https://example.com/ui-vault/covers/shadcn-button.webp"',
  );
  expect(html).toContain('name="twitter:title" content="Button · shadcn/ui · UI Vault"');
  expect(html).toContain('id="root"');
});

test("registry text cannot inject markup or replacement tokens", () => {
  const html = pageHtml(
    template,
    {
      path: "example",
      title: "A & B</title>$&",
      description: '"<tag> & $1',
    },
    base,
  );
  expect(html).toContain('property="og:title" content="A &amp; B&lt;/title&gt;$&amp; · UI Vault"');
  expect(html.match(/content="&quot;&lt;tag&gt; &amp; \$1"/g)).toHaveLength(3);
  expect(html).not.toContain("og:image");
});
