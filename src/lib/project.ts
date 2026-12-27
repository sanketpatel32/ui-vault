import { entries, type EntrySummary } from "@/data";

export const projectExamples = entries.filter((item) => item.tags.includes("project-zip"));
const byId = new Map(projectExamples.map((item) => [item.id, item]));

export function readProject(value: string | null) {
  const ids = [...new Set(value?.split(",").filter(Boolean))];
  const items = ids.flatMap((id) => byId.get(id) ?? []);
  return { items, missing: ids.length - items.length };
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

export function projectPath(items: EntrySummary[]) {
  if (!items.length) return "/builder";
  return "/builder?" + new URLSearchParams({ pick: items.map((item) => item.id).join(",") });
}

export function moveExample(items: EntrySummary[], index: number, delta: -1 | 1) {
  const to = index + delta;
  if (!items[index] || !items[to]) return items;
  const next = [...items];
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}
