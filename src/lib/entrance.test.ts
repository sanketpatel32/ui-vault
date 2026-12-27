import { expect, test } from "vite-plus/test";
import { entranceCode, entrances, type Entrance } from "./entrance";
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
