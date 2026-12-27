// Render the initial SVG only. The animation library stays inside the live preview.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readdirSync, writeFileSync } from "node:fs";
import type { ComponentType } from "react";
import type { AnimatedIconProps } from "../src/showcase/itshover/_icons/types";

const dir = new URL("../src/showcase/itshover/_icons/", import.meta.url);
const target = new URL("../public/itshover/", import.meta.url);
const files = readdirSync(dir).filter((name) => name.endsWith(".tsx"));
for (const file of files) {
  const { default: Icon } = (await import(new URL(file, dir).href)) as {
    default: ComponentType<AnimatedIconProps>;
  };
  const output = renderToStaticMarkup(createElement(Icon, { size: 48, color: "currentColor" }));
  const tags = output.match(/<svg\b[\s\S]*?<\/svg>/g);
  if (
    tags?.length !== 1 ||
    !tags[0].includes("viewBox=") ||
    /<script|<foreignObject|<image|\shref=|url\((?!#[a-z0-9_:-]+\))|\son\w+=/i.test(tags[0])
  )
    throw Error("Check SVG output for " + file);
  let svg = tags[0];
  const localClip = svg.match(/clip-path="url\(#([A-Za-z0-9_:-]+)\)"/)?.[1];
  if (localClip) {
    if (!svg.includes('<clipPath id="' + localClip + '"'))
      throw Error("Missing clip path: " + file);
    svg = svg.replaceAll(localClip, "itshover-" + file.slice(0, -4) + "-clip");
  }
  if (!svg.includes("xmlns="))
    svg = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
  const slug = file.slice(0, -4);
  const source =
    "<!-- Static rendering of " +
    slug +
    " from Its Hover · https://github.com/itshover/itshover · Apache-2.0 · https://www.apache.org/licenses/LICENSE-2.0 -->";
  writeFileSync(new URL(slug + ".svg", target), source + "\n" + svg + "\n");
}
console.log("Wrote " + files.length + " static Its Hover icons.");
