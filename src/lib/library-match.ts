import type { EntrySummary, SourceId } from "@/data";
import { componentFamilies, controlName, nameKey } from "./alternatives";
import { sourceById, categoryBySlug } from "./registry";

export const needLimit = 12;
export type Availability = "all" | "live" | "zip";

function quality(item: EntrySummary) {
  return item.tags.includes("project-zip") ? 2 : item.previewKey ? 1 : 0;
}

// Select one implementation per library. Keep the same category boundaries as Compare.
function component(items: EntrySummary[]) {
  const choices = new Map<SourceId, EntrySummary>();
  for (const item of items) {
    const current = choices.get(item.source);
    if (!current || quality(item) > quality(current)) choices.set(item.source, item);
  }
  const first = items[0];
  const name = controlName(first.name);
  return {
    id: first.id,
    name,
    key: nameKey(name),
    category: categoryBySlug.get(first.category)!.name,
    choices,
  };
}

export type Need = ReturnType<typeof component>;
const byId = new Map<string, Need>();
const catalog = Array.from(componentFamilies(), (items) => {
  const need = component(items);
  for (const item of items) byId.set(item.id, need);
  return need;
}).sort((a, b) => b.choices.size - a.choices.size || a.name.localeCompare(b.name));

export function readNeeds(ids: string[]) {
  const needs = new Set<Need>();
  let missing = 0;
  for (const id of new Set(ids)) {
    const need = byId.get(id);
    if (need) needs.add(need);
    else if (id) missing++;
  }
  return {
    needs: [...needs].slice(0, needLimit),
    missing,
    extra: Math.max(0, needs.size - needLimit),
  };
}

export function suggestNeeds(query: string, selected: Need[]) {
  const key = nameKey(query.trim());
  const chosen = new Set(selected);
  const exact: Need[] = [],
    starts: Need[] = [],
    contains: Need[] = [];
  for (const item of catalog) {
    if (chosen.has(item)) continue;
    if (item.key === key) exact.push(item);
    else if (item.key.startsWith(key)) starts.push(item);
    else if (item.key.includes(key)) contains.push(item);
  }
  return [...exact, ...starts, ...contains];
}

export function matchLibraries(needs: Need[], availability: Availability, stack: string) {
  const matches = new Map<SourceId, EntrySummary[]>();
  const minimum = availability === "zip" ? 2 : availability === "live" ? 1 : 0;
  for (const need of needs) {
    for (const [id, entry] of need.choices) {
      if (quality(entry) < minimum || (stack && !sourceById.get(id)!.stack.includes(stack)))
        continue;
      const items = matches.get(id) ?? [];
      items.push(entry);
      matches.set(id, items);
    }
  }
  return Array.from(matches, ([id, items]) => ({
    source: sourceById.get(id)!,
    items,
    missing: needs.filter((need) => !items.includes(need.choices.get(id)!)),
    live: items.filter((i) => i.previewKey).length,
    projects: items.filter((i) => quality(i) === 2).length,
  })).sort(
    (a, b) =>
      b.items.length - a.items.length ||
      b.live - a.live ||
      b.projects - a.projects ||
      a.source.name.localeCompare(b.source.name),
  );
}
