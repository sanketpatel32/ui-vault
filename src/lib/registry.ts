import { useEffect, useState } from "react";
import { version } from "./release";
import { alternativesFor } from "./alternatives";
import { commandList, type PackageManager } from "./install";
import {
  categories,
  entries,
  GROUP_LABELS,
  sources,
  type Category,
  type CategoryGroup,
  type EntrySummary,
  type License,
  type Source,
  type UIEntry,
} from "@/data";

export const sourceById = new Map<string, Source>(sources.map((s) => [s.id, s]));
export const categoryBySlug = new Map<string, Category>(categories.map((c) => [c.slug, c]));
export const entryById = new Map<string, EntrySummary>(entries.map((e) => [e.id, e]));

export function comparisonPartner(id: string, requested: string | null) {
  const match = requested && requested !== id ? entryById.get(requested) : undefined;
  return match?.previewKey ? match : undefined;
}

export function entriesByCategory(slug: string): EntrySummary[] {
  return entries.filter((e) => e.category === slug);
}

export function entriesBySource(id: string): EntrySummary[] {
  return entries.filter((e) => e.source === id);
}

// Full per-source records (install commands + source links) live in
// public/registry/<source>.json — fetched once per source, then cached.
const fullBySource = new Map<string, Promise<UIEntry[]>>();

export function loadSourceEntries(source: string): Promise<UIEntry[]> {
  let p = fullBySource.get(source);
  if (!p) {
    const fetchJson = () =>
      fetch(`${import.meta.env.BASE_URL}registry/${source}.json?v=${version}`).then(async (r) => {
        const json = (r.headers.get("content-type") ?? "").includes("json");
        if (!r.ok || !json) {
          if (!import.meta.env.DEV)
            throw new Error(`registry fetch failed for ${source}: ${r.status}`);
          // Dev server mounts public/ at root, not under the deploy base.
          const fallback = await fetch(`/registry/${source}.json`);
          if (!fallback.ok) {
            throw new Error(`registry fetch failed for ${source}: ${fallback.status}`);
          }
          return fallback.json() as Promise<UIEntry[]>;
        }
        return r.json() as Promise<UIEntry[]>;
      });

    p = fetchJson()
      // One retry for transient failures before surfacing the error.
      .catch(
        () =>
          new Promise<UIEntry[]>((resolve, reject) =>
            setTimeout(() => fetchJson().then(resolve, reject), 1200),
          ),
      )
      .catch((err) => {
        // Don't cache failures — a retry should refetch.
        fullBySource.delete(source);
        throw err;
      });
    fullBySource.set(source, p);
  }
  return p;
}

/** Preserve selection order. If any entry is missing, never copy a partial batch. */
export async function loadSelection(items: EntrySummary[]): Promise<UIEntry[]> {
  return Promise.all(
    items.map(async (item) => {
      const rows = await loadSourceEntries(item.source);
      const full = rows.find((e) => e.id === item.id);
      if (!full?.install) throw new Error("Install command unavailable");
      return full;
    }),
  );
}
export async function installCommands(
  items: EntrySummary[],
  manager?: PackageManager,
): Promise<string> {
  return commandList(await loadSelection(items), manager).join("\n");
}

interface FullEntryResult {
  entry?: UIEntry;
  /** True once the fetch failed (after retry) — the caller should show the miss. */
  failed: boolean;
}

/** Resolves a summary to its full registry record (with install + sourceUrl). */
export function useFullEntry(summary: EntrySummary | undefined): FullEntryResult {
  const [state, setState] = useState<{
    id: string;
    entry?: UIEntry;
    failed?: boolean;
  } | null>(null);
  useEffect(() => {
    if (!summary) return;
    let alive = true;
    loadSourceEntries(summary.source)
      .then((list) => {
        if (!alive) return;
        const entry = list.find((e) => e.id === summary.id);
        setState(entry ? { id: summary.id, entry } : { id: summary.id, failed: true });
      })
      .catch(() => {
        if (alive) setState({ id: summary.id, failed: true });
      });
    return () => {
      alive = false;
    };
  }, [summary]);
  return state && state.id === summary?.id
    ? { entry: state.entry, failed: state.failed === true }
    : { failed: false };
}

export function categoryCount(slug: string): number {
  let n = 0;
  for (const e of entries) if (e.category === slug) n++;
  return n;
}

export interface CategoryGroupView {
  group: CategoryGroup;
  label: string;
  items: (Category & { count: number })[];
}

export function groupedCategories(): CategoryGroupView[] {
  const groups: CategoryGroupView[] = [];
  for (const cat of categories) {
    let g = groups.find((x) => x.group === cat.group);
    if (!g) {
      g = { group: cat.group, label: GROUP_LABELS[cat.group], items: [] };
      groups.push(g);
    }
    g.items.push({ ...cat, count: categoryCount(cat.slug) });
  }
  return groups;
}

export function sourcesWithCounts(): (Source & { count: number })[] {
  return sources.map((s) => ({
    ...s,
    count: entries.filter((e) => e.source === s.id).length,
  }));
}

/** Licenses actually present in the registry, with entry counts (registry order of first use). */
export function licensesWithCounts(): { license: License; count: number }[] {
  const counts = new Map<License, number>();
  for (const e of entries) counts.set(e.license, (counts.get(e.license) ?? 0) + 1);
  return [...counts.entries()].map(([license, count]) => ({ license, count }));
}

export function featuredEntries(): EntrySummary[] {
  return entries.filter((e) => e.featured);
}

function nameTerms(name: string) {
  return new Set(
    name
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((term) => term.length > 1 && term !== "icon"),
  );
}

export function relatedEntries(entry: EntrySummary, limit = 6): EntrySummary[] {
  const alternatives = alternativesFor(entry);
  // Missing demos already have a dedicated list of live alternatives.
  const direct = entry.previewKey ? alternatives.filter((item) => item.previewKey).slice(0, 2) : [];
  const pool = entriesByCategory(entry.category).filter(
    (e) => e.id !== entry.id && !alternatives.includes(e),
  );
  const terms = nameTerms(entry.name);
  // Ignore broad tags and library labels shared by entire catalogs.
  const tags = entry.tags.filter(
    (tag) =>
      !entry.source.startsWith(tag) &&
      pool.filter((e) => e.tags.includes(tag)).length < pool.length / 4,
  );
  const section = pool.filter(
    (e) =>
      entry.sourceCategory &&
      e.source === entry.source &&
      e.sourceCategory === entry.sourceCategory,
  );
  const scored = pool.map((item) => {
    const words = nameTerms(item.name);
    const shared = [...words].filter((word) => terms.has(word)).length;
    const overlap = shared / (words.size + terms.size - shared || 1);
    const matches = tags.filter((tag) => item.tags.includes(tag) || words.has(tag)).length;
    const specificSection = section.length <= 12 && section.includes(item);
    return { item, overlap, matches, specificSection };
  });
  const related = scored
    .filter((row) => row.overlap || row.matches || row.specificSection)
    .sort(
      (a, b) =>
        b.overlap - a.overlap ||
        Number(!!b.item.previewKey) - Number(!!a.item.previewKey) ||
        b.matches - a.matches ||
        Number(b.specificSection) - Number(a.specificSection) ||
        Number(!!b.item.thumbnail) - Number(!!a.item.thumbnail),
    )
    .map(({ item }) => item);
  return [...direct, ...related].slice(0, limit);
}

export function topTags(limit = 18): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const e of entries) for (const t of e.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function stats() {
  return {
    entries: entries.length,
    sources: sources.length,
    categories: categories.length,
    livePreviews: entries.filter((e) => e.previewKey).length,
    vendorable: sources.filter((s) => s.previewMode === "live").length,
  };
}
