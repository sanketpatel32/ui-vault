import { entries, type EntrySummary } from "@/data";

// Framework labels describe implementations of the same control. Preserve meaningful
// qualifiers such as "(Word)" and "(Char)" and keep unrelated categories separate.
function family(entry: EntrySummary) {
  const name = entry.name
    .toLowerCase()
    .replace(
      /\s*\((?:(?:animate ui|radix|base ui|headless ui)(?:, primitives)?|primitives)\)$/,
      "",
    );
  return entry.category + ":" + name.replace(/[\s.-]/g, "");
}

const families = new Map<string, EntrySummary[]>();
for (const entry of entries) {
  const key = family(entry);
  const group = families.get(key);
  if (group) group.push(entry);
  else families.set(key, [entry]);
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
