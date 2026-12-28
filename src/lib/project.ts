import type { SplitLayout } from "@/components/split-view";
import { sourceById } from "./registry";
import { entries, type EntrySummary } from "@/data";

// Give every library a place near the top. Preserve curation within each one.
function interleaveLibraries() {
  const groups = new Map<string, EntrySummary[]>();
  for (const item of entries) {
    if (!item.tags.includes("project-zip")) continue;
    if (!groups.has(item.source)) groups.set(item.source, []);
    groups.get(item.source)!.push(item);
  }
  const libraries = [...groups.values()].sort((a, b) => a.length - b.length);
  const result: EntrySummary[] = [];
  for (let i = 0; i < (libraries.at(-1)?.length ?? 0); i++)
    for (const group of libraries) if (group[i]) result.push(group[i]);
  return result;
}
export const projectExamples = interleaveLibraries();
const byId = new Map(projectExamples.map((item) => [item.id, item]));

export function readProject(value: string | null) {
  const ids = [...new Set(value?.split(",").filter(Boolean))];
  const items = ids.flatMap((id) => byId.get(id) ?? []);
  return { items, missing: ids.length - items.length };
}

export function projectResults(
  pool: EntrySummary[],
  source: string,
  category: string,
  ids?: string[],
) {
  const matches = pool.filter(
    (item) =>
      byId.has(item.id) &&
      (!source || item.source === source) &&
      (!category || item.category === category),
  );
  if (!ids) return matches;
  const allowed = new Set(matches.map((item) => item.id));
  return [...new Set(ids)].filter((id) => allowed.has(id)).map((id) => byId.get(id)!);
}

// A pick link is independent, even if its contents are empty or incompatible.
export function builderProject(pick: string | null, draft: string[]) {
  const local = readProject(draft.join(",")).items;
  const linked = pick !== null;
  const { items, missing } = linked ? readProject(pick) : { items: local, missing: 0 };
  const inDraft = new Set(local.map((item) => item.id));
  const additions = linked ? items.filter((item) => !inDraft.has(item.id)) : [];
  return { linked, items, missing, local, additions };
}

export function projectPath(items: EntrySummary[], encode?: (ids: string) => string | undefined) {
  if (!items.length) return "/builder";
  const ids = items.map((item) => item.id).join(",");
  const pick = ids.length >= 160 ? (encode?.(ids) ?? ids) : ids;
  return "/builder?" + new URLSearchParams({ pick });
}

// Only the visible pair crosses the sharing boundary. Keep the rest of a draft private.
export function splitPath(items: EntrySummary[], { first, second, stacked, percent }: SplitLayout) {
  const pair = [items[first], items[second]];
  return projectPath(pair) + "&split=" + (stacked ? "stack" : "row") + "-" + percent;
}

export function sharedSplit(params: URLSearchParams, sharedPick?: string): SplitLayout | undefined {
  const match = /^(stack|row)-([2-7]\d|80)$/.exec(params.get("split") ?? "");
  if (!match) return;
  const { items, missing } = readProject(sharedPick ?? params.get("pick"));
  if (items.length !== 2 || missing) return;
  return { first: 0, second: 1, stacked: match[1] === "stack", percent: Number(match[2]) };
}

export function selectedExamples(items: EntrySummary[], query: string) {
  const rows = items.map((item, index) => ({ item, index }));
  if (!query.trim()) return rows;
  const words = query.trim().toLowerCase().split(/\s+/);
  return rows.filter(({ item, index }) => {
    const text = [item.name, sourceById.get(item.source)!.name, item.id].join(" ").toLowerCase();
    return words.every((word) =>
      word.startsWith("#") ? word === "#" + (index + 1) : text.includes(word),
    );
  });
}

export function moveExampleTo(items: EntrySummary[], index: number, to: number) {
  if (
    index === to ||
    !Number.isInteger(index) ||
    !Number.isInteger(to) ||
    !items[index] ||
    !items[to]
  )
    return items;
  const next = items.slice();
  const [item] = next.splice(index, 1);
  next.splice(to, 0, item);
  return next;
}
