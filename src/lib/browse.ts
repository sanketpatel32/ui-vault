import { entries, type EntrySummary } from "@/data";
import { searchEntries } from "@/lib/search";
import { sourceById } from "@/lib/registry";

export interface BrowseFilters {
  q: string;
  src: string;
  lic: string;
  tag: string;
  cat: string;
  sort: string;
  live?: boolean;
}

export function browseResults(
  filters: BrowseFilters,
  pool: EntrySummary[] = entries,
): EntrySummary[] {
  const { q, src, lic, tag, cat, sort, live } = filters;
  const searching = q.trim().length > 0;
  const allowed = searching && pool !== entries ? new Set(pool.map((e) => e.id)) : null;
  // Paginate only after all filters so a library's matches cannot be cut off.
  const candidates = searching ? searchEntries(q, entries.length) : pool;
  const list = candidates.filter(
    (e) =>
      (!allowed || allowed.has(e.id)) &&
      (!src || src === e.source) &&
      (!cat || cat === e.category) &&
      (!tag || e.tags.includes(tag)) &&
      (!lic || lic === e.license) &&
      (!live || e.previewKey),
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
