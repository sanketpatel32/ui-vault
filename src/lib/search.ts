import { toolById } from "@/data/tools";
import Fuse from "fuse.js";
import { entries, sources, type EntrySummary, type SourceId } from "@/data";
import { categoryBySlug, sourceById } from "@/lib/registry";
import { nameKey } from "./alternatives";

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[-_./]+/g, " ")
    .trim();
}

const aliases = new Map<string, SourceId>();
for (const source of sources) {
  aliases.set(source.id, source.id);
  aliases.set(normalize(source.name).replaceAll(" ", ""), source.id);
}

export function libraryQuery(query: string) {
  const libraries = new Set<SourceId>();
  let unknown = false;
  const text = query
    .replace(/(^|\s)@(\S+)/g, (_, space, alias: string) => {
      const id = aliases.get(normalize(alias).replaceAll(" ", ""));
      if (id) libraries.add(id);
      else unknown = true;
      return space;
    })
    .trim();
  const quoted = text.match(/^"([^"]+)"$/);
  return { text: quoted ? quoted[1].trim() : text, libraries, unknown, exact: !!quoted };
}

export function toggleExactName(query: string) {
  const { text, exact, libraries } = libraryQuery(query);
  return [...Array.from(libraries, (id) => "@" + id), exact ? text : '"' + text + '"'].join(" ");
}

// Search terms can span the component name, library and metadata. Index once, not per keystroke.
function indexEntries() {
  return entries.map((entry) => {
    const name = normalize(entry.name);
    const source = normalize(sourceById.get(entry.source)?.name ?? "");
    const tool = toolById.get(entry.id);
    const fields = [
      tool?.title,
      tool?.keywords,
      tool?.detail,
      tool?.group,
      entry.id,
      source,
      entry.source,
      categoryBySlug.get(entry.category)?.name,
      entry.sourceCategory,
      ...entry.tags,
      entry.description,
    ];
    return {
      entry,
      name,
      task: tool && normalize(tool.title).replaceAll(" ", ""),
      compact: name.replaceAll(" ", ""),
      source,
      library: source.replaceAll(" ", ""),
      control: nameKey(entry.name),
      text: normalize(fields.join(" ")),
    };
  });
}
let index: ReturnType<typeof indexEntries> | undefined;
let fuzzy: Fuse<ReturnType<typeof indexEntries>[number]> | undefined;

// Preserve relevance and registry order inside a tier, breaking ties by what
// you can try or reuse. Decide before slicing so Quick jump sees the same top hits.
function availability(entry: EntrySummary) {
  return entry.tags.includes("project-zip") ? 2 : entry.previewKey ? 1 : 0;
}
function actionableFirst(a: EntrySummary, b: EntrySummary) {
  return availability(b) - availability(a);
}

export function searchEntries(query: string, limit = 24): EntrySummary[] {
  const { text: term, libraries, unknown, exact } = libraryQuery(query);
  if (unknown || limit <= 0) return [];
  const q = normalize(term);
  if (!q && !libraries.size) return [];
  const items = (index ??= indexEntries());
  const pool = libraries.size ? items.filter(({ entry }) => libraries.has(entry.source)) : items;
  if (exact) {
    const key = nameKey(term);
    return pool
      .filter((item) => item.control === key)
      .map((item) => item.entry)
      .sort(actionableFirst)
      .slice(0, limit);
  }
  if (!q) return libraries.size ? pool.slice(0, limit).map((item) => item.entry) : [];
  if (q.length === 1)
    return pool
      .filter((item) => item.name.startsWith(q))
      .slice(0, limit)
      .map((item) => item.entry);
  const tokens = q.split(/\s+/);
  const compact = tokens.join("");
  const ranked: EntrySummary[][] = [[], [], [], [], []];
  for (const { entry, name, compact: title, task, text, library } of pool) {
    if (
      title === compact ||
      compact === library + title ||
      compact === entry.source + title ||
      compact === title + library ||
      compact === title + entry.source
    )
      ranked[0].push(entry);
    else if (task === compact || title.startsWith(compact)) ranked[1].push(entry);
    else if (title.includes(compact)) ranked[2].push(entry);
    else if (tokens.every((token) => name.includes(token) || text.includes(token))) {
      ranked[tokens.some((token) => name.includes(token)) ? 3 : 4].push(entry);
    }
  }
  const matches = ranked.flatMap((tier) => tier.sort(actionableFirst));
  // Fall back to typo tolerance only if the full query has no literal matches.
  if (matches.length || q.length < 3) return matches.slice(0, limit);
  fuzzy ??= new Fuse(items, { keys: ["name", "source"], threshold: 0.28, ignoreLocation: true });
  return fuzzy
    .search(q, libraries.size ? {} : { limit })
    .filter(({ item }) => !libraries.size || libraries.has(item.entry.source))
    .slice(0, limit)
    .map((result) => result.item.entry);
}
