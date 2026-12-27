import { expect, test } from "vite-plus/test";
import { sources, entries } from "@/data";
import { findLibraries } from "./libraries";

test("library directory accounts for every component and separates demo availability", () => {
  const all = findLibraries(new URLSearchParams());
  expect(all.length).toBe(sources.length);
  expect(all.reduce((n, s) => n + s.count, 0)).toBe(entries.length);
  expect(all.reduce((n, s) => n + s.live, 0)).toBe(entries.filter((e) => e.previewKey).length);
  for (const row of all)
    expect(
      row.examples.every((e) => e.source === row.source.id && e.previewKey && e.thumbnail),
    ).toBe(true);
  expect(findLibraries(new URLSearchParams("mode=docs"))).toEqual(all.filter((s) => !s.live));
  expect(findLibraries(new URLSearchParams("mode=live"))).toEqual(all.filter((s) => s.live > 0));
});
test("search combines technology terms, stack, availability and sorting", () => {
  const rows = findLibraries(
    new URLSearchParams("q=react+tailwind&mode=live&stack=motion&sort=count"),
  );
  expect(rows.length).toBeGreaterThan(1);
  expect(
    rows.every(
      (row, i) =>
        row.source.stack.includes("motion") &&
        row.live > 0 &&
        (!i || rows[i - 1].count >= row.count),
    ),
  ).toBe(true);
  expect(findLibraries(new URLSearchParams("q=NoSuchLibrary"))).toHaveLength(0);
});
