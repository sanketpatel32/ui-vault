import { expect, test } from "vite-plus/test";
import { entranceCode, entrances, type Entrance } from "./entrance";
import { projectFiles } from "./project-archive";
import { entryById } from "./registry";
import { showcaseLoaders } from "@/showcase";

test("all seven entrance recipes map to the real component, timing curve and reduced motion guards", () => {
  const sources = import.meta.glob<string>("../showcase/amicro/*/effect.tsx", {
    query: "?raw",
    import: "default",
    eager: true,
  });
  expect(Object.keys(sources)).toHaveLength(Object.keys(entrances).length);
  for (const slug of Object.keys(entrances) as Entrance[]) {
    const item = entryById.get("amicro-" + slug)!;
    expect(item.previewKey).toBe(item.id);
    expect(showcaseLoaders[item.id]).toBeTypeOf("function");
    const { title, jsx, css } = entranceCode(slug, 750, 250);
    const component = title.replaceAll(" ", "");
    const source = sources["../showcase/amicro/" + slug + "/effect.tsx"];
    expect(source).toContain("export function " + component);
    expect(source).toContain("duration = " + entrances[slug].ms / 1000);
    expect(source).toContain(entrances[slug].ease);
    expect(jsx).toContain("useReducedMotion");
    expect(jsx).toContain("<" + component + " duration={0.75} delay={0.25}>");
    expect(css).toContain("prefers-reduced-motion: no-preference");
    expect(css).toContain("750ms cubic-bezier(" + entrances[slug].ease + ") 250ms backwards");
  }
});
test("the exports keep direction, scale and blur and reject invalid timing", () => {
  expect(entranceCode("slide-right", 500, 0).css).toContain("translateX(-40px)");
  expect(entranceCode("fade-up", 500, 0).css).toContain("translateY(20px)");
  expect(entranceCode("zoom-in", 500, 0).css).toContain("scale(0.85); filter: blur(12px)");
  expect(() => entranceCode("fade-in", NaN, 0)).toThrow();
  expect(() => entranceCode("fade-in", 500, -1)).toThrow();
});

test("Amicro projects carry the MIT source and portable styles for exactly the requested timing", async () => {
  const ids = Object.keys(entrances).map((slug) => "amicro-" + slug);
  const files = await projectFiles(ids, "light");
  for (const id of ids) {
    const code = files["src/examples/" + id + ".tsx"];
    expect(code).toContain("Copyright (c) 2026 SYED SUBHAN UDDIN");
    expect(code).toContain("useReducedMotion");
    expect(files["src/effects/" + id.slice("amicro-".length) + ".css"]).toContain(
      "prefers-reduced-motion",
    );
  }
  expect(JSON.parse(files["package.json"]).dependencies["framer-motion"]).toBe("13.1.1");
  const settings = { duration: 1200, delay: 350 };
  const configured = await projectFiles(["amicro-fade-in"], "dark", settings);
  expect(configured["src/examples/amicro-fade-in.tsx"]).toContain("duration={1.2} delay={0.35}");
  expect(configured["src/effects/fade-in.css"]).toBe(entranceCode("fade-in", 1200, 350).css);
  await expect(projectFiles(["radix-switch"], "light", settings)).rejects.toThrow();
  await expect(projectFiles(ids, "light", settings)).rejects.toThrow();
});
