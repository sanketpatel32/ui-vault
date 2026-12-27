import { sources, type Source } from "@/data";
import { entriesBySource } from "./registry";
import { stackLabel } from "./browse";

function keywords(source: Source) {
  return [source.id, source.name, source.tagline, ...source.stack, ...source.stack.map(stackLabel)]
    .join(" ")
    .toLowerCase();
}
const libraries = sources.map((source) => {
  const components = entriesBySource(source.id);
  const live = components.filter((e) => e.previewKey);
  const examples = live
    .filter((e) => e.thumbnail)
    .sort(
      (a, b) =>
        (a.cover ?? Infinity) - (b.cover ?? Infinity) ||
        Number(!!b.featured) - Number(!!a.featured),
    );
  return {
    source,
    keywords: keywords(source),
    count: components.length,
    live: live.length,
    examples,
  };
});
export type Library = (typeof libraries)[number];
export const stacks = [...new Set(sources.flatMap((s) => s.stack))].sort((a, b) =>
  stackLabel(a).localeCompare(stackLabel(b)),
);

export function findLibraries(params: URLSearchParams) {
  const terms = (params.get("q") ?? "").trim().toLowerCase().split(/\s+/);
  const stack = params.get("stack");
  const mode = params.get("mode");
  const sort = params.get("sort");
  return libraries
    .filter(
      ({ source, keywords, live }) =>
        terms.every((t) => keywords.includes(t)) &&
        (!stack || source.stack.includes(stack)) &&
        (mode !== "live" || live > 0) &&
        (mode !== "docs" || live === 0),
    )
    .sort((a, b) => {
      const byName = a.source.name.localeCompare(b.source.name);
      if (sort === "name") return byName;
      if (sort === "count") return b.count - a.count || byName;
      if (sort === "live") return b.live - a.live || byName;
      return (
        (a.examples[0]?.cover ?? Infinity) - (b.examples[0]?.cover ?? Infinity) ||
        Number(!!b.examples.length) - Number(!!a.examples.length) ||
        Number(!!b.live) - Number(!!a.live) ||
        byName
      );
    });
}
