import type { EntrySummary } from "@/data";
import { browseResults, liveOnly, type BrowseFilters } from "./browse";
import { libraryQuery, toggleExactName } from "./search";

type Scope = { source?: string; category?: string };

export function readFilters(
  params: URLSearchParams,
  { source, category }: Scope = {},
): BrowseFilters {
  const get = (key: string) => params.get(key) ?? "";
  return {
    q: get("q"),
    src: source ?? get("src"),
    cat: category ?? get("cat"),
    lic: get("lic"),
    tag: get("tag"),
    stack: get("stack"),
    sort: get("sort"),
    live: liveOnly(params),
    zip: get("zip") === "1",
  };
}

export function resetFilters(params: URLSearchParams) {
  const next = new URLSearchParams(params);
  for (const key of ["q", "src", "cat", "lic", "tag", "stack", "live", "zip", "page", "compare"])
    next.delete(key);
  if (next.get("view") === "live") next.delete("view");
  return next;
}

// Only offer changes that restore results in this same library, category or personal list.
export function searchRecovery(
  params: URLSearchParams,
  pool: EntrySummary[],
  scope: Scope = {},
  notes?: Record<string, string>,
) {
  const { q, src, cat, tag, lic, stack, live, zip } = readFilters(params, scope);
  const alternatives: { label: string; count: number; params: URLSearchParams }[] = [];
  const { text, unknown, libraries, exact } = libraryQuery(q);
  const queryOnly = new URLSearchParams({ q });
  const candidates = q ? browseResults(readFilters(queryOnly), pool, notes) : pool;
  function suggest(label: string, keys: string[], query = q) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const key of keys) next.delete(key);
    if (query !== q) {
      if (query) next.set("q", query);
      else next.delete("q");
    }
    const filters = readFilters(next, scope);
    const count =
      query === q
        ? browseResults({ ...filters, q: "", sort: "" }, candidates).length
        : browseResults(filters, pool, notes).length;
    if (count) alternatives.push({ label, count, params: next });
  }
  const keyword = exact ? '"' + text + '"' : text;
  if (unknown) {
    const corrected = [...Array.from(libraries, (id) => "@" + id), keyword].join(" ").trim();
    if (corrected) suggest("Remove unknown library", [], corrected);
  } else {
    if (exact) suggest("Include partial matches", [], toggleExactName(q));
    if (libraries.size && text) suggest("Remove @library filters", [], keyword);
  }
  if (zip || tag === "project-zip")
    suggest("Remove ZIP filter", tag === "project-zip" ? ["zip", "tag"] : ["zip"]);
  if (live)
    suggest(
      "Include install-only results",
      params.get("view") === "live" ? ["live", "view"] : ["live"],
    );
  if (!scope.source && src) suggest("Remove library filter", ["src"]);
  if (!scope.category && cat) suggest("Remove category filter", ["cat"]);
  if (tag && tag !== "project-zip") suggest("Remove tag filter", ["tag"]);
  if (stack) suggest("Remove stack filter", ["stack"]);
  if (lic) suggest("Remove license filter", ["lic"]);
  if (!alternatives.length && q) {
    const next = resetFilters(params);
    next.set("q", q);
    const count = browseResults(
      { ...readFilters(next, scope), q: "", sort: "" },
      candidates,
    ).length;
    if (count) alternatives.push({ label: "Keep search only", count, params: next });
  }
  if (
    q &&
    (zip || live || (!scope.source && src) || (!scope.category && cat) || tag || stack || lic)
  )
    suggest("Clear search only", [], "");
  return { alternatives, unknown };
}
