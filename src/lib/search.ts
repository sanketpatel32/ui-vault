import Fuse from "fuse.js";
import { entries, type EntrySummary } from "@/data";
import { categoryBySlug, sourceById } from "@/lib/registry";

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[-_./]+/g, " ")
    .trim();
}

// Search terms can span the component name, library and metadata. Index once, not per keystroke.
const items = entries.map((entry) => {
  const name = normalize(entry.name);
  const source = normalize(sourceById.get(entry.source)?.name ?? "");
  const fields = [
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
    compact: name.replaceAll(" ", ""),
    source,
    text: normalize(fields.join(" ")),
  };
});
const fuzzy = new Fuse(items, { keys: ["name", "source"], threshold: 0.28, ignoreLocation: true });

export function searchEntries(query: string, limit = 24): EntrySummary[] {
  const q = normalize(query);
  if (!q) return [];
  if (q.length === 1)
    return items
      .filter((item) => item.name.startsWith(q))
      .slice(0, limit)
      .map((item) => item.entry);
  const tokens = q.split(/\s+/);
  const compact = tokens.join("");
  const ranked: EntrySummary[][] = [[], [], [], [], []];
  for (const { entry, name, compact: title, text } of items) {
    if (title === compact) ranked[0].push(entry);
    else if (title.startsWith(compact)) ranked[1].push(entry);
    else if (title.includes(compact)) ranked[2].push(entry);
    else if (tokens.every((token) => name.includes(token) || text.includes(token))) {
      ranked[tokens.some((token) => name.includes(token)) ? 3 : 4].push(entry);
    }
  }
  const matches = ranked.flat();
  // Fall back to typo tolerance only if the full query has no literal matches.
  if (matches.length || q.length < 3) return matches.slice(0, limit);
  return fuzzy.search(q, { limit }).map((result) => result.item.entry);
}
