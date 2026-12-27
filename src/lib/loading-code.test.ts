import { expect, test } from "vite-plus/test";
import * as spinners from "loading-dev";
import { entries } from "@/data";
import { loadingExample, spinnerCode, loaderCode } from "./loading-code";
import { projectFiles } from "./project-archive";

test("every exported spinner maps to the named package component behind the live preview", () => {
  for (const item of entries.filter((e) => e.source === "loadingdev")) {
    const slug = item.id.slice("loadingdev-".length) as keyof typeof spinners.SPINNERS;
    const name = loadingExample(item.id).match(/import \{ (\w+) \}/)?.[1] as keyof typeof spinners;
    expect(item.tags).toContain("project-zip");
    expect(spinners[name]).toBe(spinners.SPINNERS[slug]);
    expect(loadingExample(item.id)).toContain('aria-label="Loading"');
  }
});

test("exportable loader projects match the installed set and include the stylesheet", async () => {
  const all = entries.filter((e) => e.source === "genloaders");
  const supported = all.filter((e) => e.previewKey);
  expect(all.filter((e) => e.tags.includes("project-zip"))).toEqual(supported);
  const files = await projectFiles(
    supported.map((e) => e.id),
    "dark",
  );
  for (const item of supported) {
    const code = files["src/examples/" + item.id + ".tsx"];
    expect(code).toContain("generative-loaders/styles.css");
    expect(code).toContain('variant="' + item.id.split("-").slice(2).join("-") + '"');
  }
  await expect(projectFiles(["genloaders-image-bloom"], "dark")).rejects.toThrow();
});

test("loading code keeps custom dimensions and treats sample text as data", () => {
  const text = loaderCode("text", "decode", 0.5, '</script> { "hello" }');
  expect(text).not.toContain("</script>");
  expect(text).toContain("speed={0.5}");
  expect(spinnerCode("Arc", 44, 750, "#abcd01")).toContain(
    '<Arc size={44} duration={750} color="#abcd01" />',
  );
  expect(() => spinnerCode("Arc", 55, Infinity)).toThrow();
  expect(() => loaderCode("image", 'bad" variant', 1)).toThrow();
});
