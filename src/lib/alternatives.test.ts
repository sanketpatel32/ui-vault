import { expect, test } from "vite-plus/test";
import { alternativesFor, comparableDemos, liveMatches, nameKey } from "./alternatives";
import { entryById } from "./registry";

test("alternatives prioritize live examples of the same control from another library", () => {
  const button = entryById.get("shadcn-button")!;
  const items = alternativesFor(button);
  expect(items.length).toBeGreaterThan(3);
  expect(items[0].previewKey).toBeTruthy();
  expect(items.some((e) => e.source === "animateui" && e.name.includes("("))).toBe(true);
  expect(items.every((e) => e.source !== button.source && e.category === button.category)).toBe(
    true,
  );
  expect(items.some((e) => e.id === "magicui-shimmer-button")).toBe(false);
  expect(alternativesFor({ ...button, name: "Button (Char)" })).toEqual([]);
  expect(alternativesFor({ ...button, name: "Button", category: "other" })).toEqual([]);
});

test("library comparisons offer symmetric, distinct, live pairs with matching categories", () => {
  const matches = liveMatches();
  expect(matches.get("baseui")?.get("radix")).toHaveLength(12);
  for (const [source, others] of matches) {
    expect(others.has(source)).toBe(false);
    for (const [target, pairs] of others) {
      expect(new Set(pairs.map(([item]) => item.id)).size).toBe(pairs.length);
      expect(matches.get(target)?.get(source)).toHaveLength(pairs.length);
      for (const [a, b] of pairs) {
        expect(a.previewKey && b.previewKey).toBeTruthy();
        expect(a.category).toBe(b.category);
        expect(alternativesFor(a)).toContain(b);
      }
    }
  }
});

test("result comparison respects library filters and excludes non-live or unrelated items", () => {
  const a = entryById.get("baseui-switch")!;
  const b = entryById.get("radix-switch")!;
  const other = entryById.get("shadcn-button")!;
  expect(comparableDemos([{ ...b, previewKey: undefined }, a, a, other])).toEqual([a]);
  expect(comparableDemos([b, other, a, a])).toEqual([b, a]);
  expect(nameKey("Switch (Base UI)")).toBe(nameKey("Switch"));
  expect(nameKey("Split Text (Word)")).not.toBe(nameKey("Split Text"));
});
