import { tools } from "@/data/tools";
import { sections } from "@/data/sections";
import { categories, entries, sources, type EntrySummary, type SourceId } from "@/data";
import { kits } from "@/data/kits";
import { entryById, featuredEntries } from "./registry";
import { libraryQuery, searchEntries } from "./search";
import type { Collection, SavedSearch } from "./store";

export type Destination = {
  title: string;
  path: string;
  kind:
    | "Library"
    | "Collection"
    | "Pinned search"
    | "Page"
    | "Tool"
    | "Category"
    | "Starter kit"
    | "Component";
  entry?: EntrySummary;
  filter?: SourceId;
};

const destinations: Destination[] = [
  ...sections.map(({ title, path }) => ({
    title,
    path: path === "browse" ? "/" : "/" + path,
    kind: "Page" as const,
  })),
  ...tools.map((tool) => ({ title: tool.title, path: "/tools/" + tool.id, kind: "Tool" as const })),
  ...sources.map((s) => ({ title: s.name, path: "/source/" + s.id, kind: "Library" as const })),
  ...categories.map((s) => ({ title: s.name, path: "/c/" + s.slug, kind: "Category" as const })),
  ...kits.map((s) => ({ title: s.name, path: "/kits/" + s.slug, kind: "Starter kit" as const })),
];

function asResult(entry: EntrySummary): Destination {
  return { title: entry.name, path: "/component/" + entry.id, kind: "Component", entry };
}

function normalize(s: string) {
  return s.toLowerCase().replace(/[-./_&\s]+/g, "");
}

const liveSources = new Set(entries.filter((e) => e.previewKey).map((e) => e.source));

export function applyLibrary(query: string, id: SourceId) {
  const prefix = query.replace(/(^|\s)@\S*$/, "").trimEnd();
  return (prefix ? prefix + " " : "") + "@" + id + " ";
}

export function librarySuggestions(query: string, playground = false) {
  const scope = query.match(/(?:^|\s)@(\S*)$/);
  if (!scope) return null;
  const term = normalize(scope[1]);
  const { libraries } = libraryQuery(query.slice(0, scope.index));
  return sources
    .filter(
      (s) =>
        !libraries.has(s.id) &&
        (!playground || liveSources.has(s.id)) &&
        (normalize(s.name).includes(term) || s.id.includes(term)),
    )
    .sort(
      (a, b) =>
        Number(b.id === term) - Number(a.id === term) ||
        Number(!a.id.startsWith(term)) - Number(!b.id.startsWith(term)) ||
        a.name.localeCompare(b.name),
    );
}

export function jumpResults(
  query: string,
  playground: boolean,
  recent: string[],
  projects: Collection[],
  pins: SavedSearch[],
): Destination[] {
  const q = query.trim();
  const options = librarySuggestions(query, playground);
  if (options)
    return options.map((s) => ({
      title: s.name,
      path: "/source/" + s.id,
      kind: "Library",
      filter: s.id,
    }));
  const recentItems = recent.flatMap((id) => {
    const entry = entryById.get(id);
    return entry ? [entry] : [];
  });
  if (playground) {
    const pool = q
      ? searchEntries(q, Number.MAX_SAFE_INTEGER)
      : [...new Set([...recentItems, ...featuredEntries()])];
    return pool
      .filter((e) => e.previewKey)
      .slice(0, 12)
      .map(asResult);
  }
  const personal: Destination[] = [
    ...pins.map((p) => ({
      title: p.name,
      path: "/browse?" + p.query,
      kind: "Pinned search" as const,
    })),
    ...projects.map((p) => ({
      title: p.name,
      path: "/collections/" + p.id,
      kind: "Collection" as const,
    })),
  ];
  if (!q)
    return [
      ...recentItems.slice(0, 4).map(asResult),
      ...personal.slice(0, 3),
      ...destinations.filter((d) => d.kind === "Page"),
    ];
  const term = normalize(q);
  const matches = searchEntries(q, 12).map(asResult);
  if (!term) return matches;
  const links = [...personal, ...destinations]
    .filter((item) => normalize(item.title).includes(term))
    .sort(
      (a, b) =>
        normalize(a.title).indexOf(term) - normalize(b.title).indexOf(term) ||
        a.title.length - b.title.length,
    );
  const exact = (d: Destination) => normalize(d.title) === term;
  const top = matches.filter(exact).slice(0, 4);
  const suggestions = links.slice(0, 4);
  return [
    ...top,
    ...suggestions,
    ...matches.filter((d) => !top.includes(d)),
    ...links.slice(4),
  ].slice(0, 12);
}
