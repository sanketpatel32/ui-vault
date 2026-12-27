import { entries, type EntrySummary } from "@/data";
import { libraryQuery, searchEntries } from "@/lib/search";
import { sourceById } from "@/lib/registry";

const technologyNames = new Map(
  Object.entries({
    "base-ui": "Base UI",
    css: "CSS",
    "css-modules": "CSS Modules",
    d3: "D3",
    gsap: "GSAP",
    nextjs: "Next.js",
    shadcn: "shadcn/ui",
    svg: "SVG",
    tailwind: "Tailwind CSS",
    three: "Three.js",
    typescript: "TypeScript",
    wasm: "WebAssembly",
    webgl: "WebGL",
  }),
);

export function stackLabel(key: string) {
  return technologyNames.get(key) ?? key.charAt(0).toUpperCase() + key.slice(1);
}

export const livePageSize = 4;

export function liveOnly(params: URLSearchParams) {
  return params.get("live") === "1" || params.get("view") === "live";
}

export interface BrowseFilters {
  q: string;
  src: string;
  lic: string;
  tag: string;
  cat: string;
  sort: string;
  live?: boolean;
  zip?: boolean;
  stack?: string;
}

export type Facets = Pick<BrowseFilters, "cat" | "lic" | "tag" | "stack">;

function matches(entry: EntrySummary, { cat, lic, tag, stack }: Facets) {
  return (
    (!cat || cat === entry.category) &&
    (!lic || lic === entry.license) &&
    (!tag || entry.tags.includes(tag)) &&
    (!stack || sourceById.get(entry.source)?.stack.includes(stack))
  );
}

// Each choice counts the matches if only that field changed.
export function filterCounts(candidates: EntrySummary[], filters: Facets) {
  const counts = {
    cat: new Map<string, number>(),
    lic: new Map<string, number>(),
    stack: new Map<string, number>(),
    tag: new Map<string, number>(),
    results: 0,
  };
  function add(count: Map<string, number>, key: string) {
    count.set(key, (count.get(key) ?? 0) + 1);
  }
  for (const item of candidates) {
    if (matches(item, filters)) counts.results++;
    if (matches(item, { ...filters, cat: "" })) add(counts.cat, item.category);
    if (matches(item, { ...filters, lic: "" })) add(counts.lic, item.license);
    if (matches(item, { ...filters, stack: "" }))
      for (const key of sourceById.get(item.source)?.stack ?? []) add(counts.stack, key);
    if (matches(item, { ...filters, tag: "" }))
      for (const tag of new Set(item.tags)) add(counts.tag, tag);
  }
  return counts;
}

export function browseResults(
  filters: BrowseFilters,
  pool: EntrySummary[] = entries,
  itemNotes?: Record<string, string>,
): EntrySummary[] {
  const { q, src, sort, live } = filters;
  const searching = q.trim().length > 0;
  const allowed = searching && pool !== entries ? new Set(pool.map((e) => e.id)) : null;
  // Paginate only after all filters so a library's matches cannot be cut off.
  const candidates = searching ? searchEntries(q, entries.length) : pool;
  if (searching && itemNotes) {
    const ranked = new Set(candidates.map((e) => e.id));
    const { text, libraries, unknown, exact } = libraryQuery(q);
    const term = text.toLowerCase();
    if (!unknown && !exact && term)
      for (const entry of pool)
        if (
          (!libraries.size || libraries.has(entry.source)) &&
          !ranked.has(entry.id) &&
          itemNotes[entry.id]?.toLowerCase().includes(term)
        )
          candidates.push(entry);
  }
  const list = candidates.filter(
    (e) =>
      (!allowed || allowed.has(e.id)) &&
      (!src || src === e.source) &&
      matches(e, filters) &&
      (!live || e.previewKey) &&
      (!filters.zip || e.tags.includes("project-zip")),
  );
  if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "source")
    list.sort(
      (a, b) =>
        (sourceById.get(a.source)?.name ?? a.source).localeCompare(
          sourceById.get(b.source)?.name ?? b.source,
        ) || a.name.localeCompare(b.name),
    );
  return list;
}
