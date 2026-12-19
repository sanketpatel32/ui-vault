import { entries, type EntrySummary } from "@/data";
import { searchEntries } from "@/lib/search";

export interface BrowseFilters {
  q: string;
  src: string;
  lic: string;
  tag: string;
  cat: string;
  sort: string;
}

export const SEARCH_RESULT_LIMIT = 24;

export function browseResults(filters: BrowseFilters): EntrySummary[] {
  const q = filters.q.trim();
  const filtered = filters.cat || filters.src || filters.lic || filters.tag;
  // The cap applies to matches inside the selected filters. Preserve Fuse's ranking.
  let list = q ? searchEntries(q, filtered ? entries.length : SEARCH_RESULT_LIMIT) : entries;
  if (filters.cat) list = list.filter((e) => e.category === filters.cat);
  if (filters.src) list = list.filter((e) => e.source === filters.src);
  if (filters.lic) list = list.filter((e) => e.license === filters.lic);
  if (filters.tag) list = list.filter((e) => e.tags.includes(filters.tag));
  if (q && filtered) list = list.slice(0, SEARCH_RESULT_LIMIT);

  if (filters.sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  if (filters.sort === "source")
    list = [...list].sort(
      (a, b) => a.source.localeCompare(b.source) || a.name.localeCompare(b.name),
    );
  return list;
}
