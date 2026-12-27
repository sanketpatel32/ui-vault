import { entries, type EntrySummary } from "@/data";

export const projectExamples = entries.filter((item) => item.tags.includes("project-zip"));
const byId = new Map(projectExamples.map((item) => [item.id, item]));

export function readProject(value: string | null) {
  const ids = [...new Set(value?.split(",").filter(Boolean))];
  const items = ids.flatMap((id) => byId.get(id) ?? []);
  return { items, missing: ids.length - items.length };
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
