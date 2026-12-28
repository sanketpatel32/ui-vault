import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { version } from "../package.json";
import { pageHtml, staticPages } from "./static-pages";

const base = new URL("https://sanketpatel32.github.io/ui-vault/");
const template = readFileSync("dist/index.html", "utf8");
if (!template.includes('src="' + base.pathname + "assets/"))
  throw Error("Build for GitHub Pages first");
const paths = new Set<string>();
for (const page of staticPages()) {
  if (!/^[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(page.path) || paths.has(page.path))
    throw Error("Invalid or duplicate page " + page.path);
  if (page.image && !existsSync(join("dist", page.image))) throw Error("Missing " + page.image);
  const folder = join("dist", page.path);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "index.html"), pageHtml(template, page, base));
  paths.add(page.path);
}
writeFileSync("dist/404.html", template);
writeFileSync("dist/version.txt", version + "\n");
console.log("Generated " + paths.size + " direct links and a fallback for GitHub Pages");
