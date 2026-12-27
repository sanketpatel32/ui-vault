import { entries, type EntrySummary } from "@/data";

// Framework labels describe implementations of the same control. Preserve meaningful
// qualifiers such as "(Word)" and "(Char)" and keep unrelated categories separate.
export function controlName(name: string) {
  return name.replace(
    /\s*\((?:(?:animate ui|radix|base ui|headless ui)(?:, primitives)?|primitives)\)$/i,
    "",
  );
}

export function nameKey(name: string) {
  return controlName(name)
    .toLowerCase()
    .replace(/[\s._/-]/g, "");
}

function family(entry: EntrySummary) {
  return entry.category + ":" + nameKey(entry.name);
}

const families = new Map<string, EntrySummary[]>();
for (const entry of entries) {
  const key = family(entry);
  const group = families.get(key);
  if (group) group.push(entry);
  else families.set(key, [entry]);
}

export function componentFamilies() {
  return families.values();
}

export function alternativesFor(entry: EntrySummary) {
  return (families.get(family(entry)) ?? [])
    .filter((item) => item.source !== entry.source)
    .sort(
      (a, b) =>
        Number(!!b.previewKey) - Number(!!a.previewKey) ||
        Number(!!b.thumbnail) - Number(!!a.thumbnail),
    );
}

export type Match = [EntrySummary, EntrySummary];

// Respect active filters and search order. Don't compare unrelated controls
// with the same name or include the same library twice.
export function comparableDemos(matches: EntrySummary[]) {
  const first = matches.find((item) => item.previewKey);
  if (!first) return [];
  const allowed = new Set(alternativesFor(first));
  const bySource = new Map([[first.source, first]]);
  for (const item of matches)
    if (item.previewKey && allowed.has(item) && !bySource.has(item.source))
      bySource.set(item.source, item);
  return [...bySource.values()];
}

// Give each library one place per control, even when it offers several implementations.
export function liveMatches() {
  const result = new Map<string, Map<string, Match[]>>();
  for (const group of families.values()) {
    const live = new Map<string, EntrySummary>();
    for (const item of group)
      if (item.previewKey && !live.has(item.source)) live.set(item.source, item);
    if (live.size < 2) continue;
    for (const first of live.values()) {
      const others = result.get(first.source) ?? new Map<string, Match[]>();
      for (const second of live.values()) {
        if (second === first) continue;
        const matches = others.get(second.source) ?? [];
        matches.push([first, second]);
        others.set(second.source, matches);
      }
      result.set(first.source, others);
    }
  }
  return result;
}
