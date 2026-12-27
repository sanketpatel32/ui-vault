import { categories, sources, type EntrySummary } from "@/data";
import { kits } from "@/data/kits";
import { entryById, featuredEntries } from "./registry";
import { searchEntries } from "./search";
import type { Collection, SavedSearch } from "./store";

export type Destination = {
  title: string;
  path: string;
  kind:
    | "Library"
    | "Collection"
    | "Pinned search"
    | "Page"
    | "Category"
    | "Starter kit"
    | "Component";
  entry?: EntrySummary;
};

const destinations: Destination[] = [
  { title: "Explore", path: "/", kind: "Page" },
  { title: "Shortlist", path: "/shortlist", kind: "Page" },
  { title: "Saved", path: "/favorites", kind: "Page" },
  { title: "Collections", path: "/collections", kind: "Page" },
  { title: "Starter kits", path: "/kits", kind: "Page" },
  { title: "Color Lab", path: "/colors", kind: "Page" },
  { title: "Chart Studio", path: "/charts", kind: "Page" },
  { title: "Compare libraries", path: "/libraries/compare", kind: "Page" },
  { title: "Libraries", path: "/libraries", kind: "Page" },
  { title: "Recently viewed", path: "/recent", kind: "Page" },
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

export function jumpResults(
  query: string,
  playground: boolean,
  recent: string[],
  projects: Collection[],
  pins: SavedSearch[],
): Destination[] {
  const q = query.trim();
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
