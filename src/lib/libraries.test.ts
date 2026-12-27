import { expect, test } from "vite-plus/test";
import { sources, entries } from "@/data";
import { findLibraries } from "./libraries";

test("library directory accounts for every component and separates demo availability", () => {
  const all = findLibraries(new URLSearchParams());
  expect(all.length).toBe(sources.length);
  expect(all.reduce((n, s) => n + s.count, 0)).toBe(entries.length);
  expect(all.reduce((n, s) => n + s.live, 0)).toBe(entries.filter((e) => e.previewKey).length);
  for (const row of all)
    expect(row.examples.every((e) => e.source === row.source.id && e.previewKey)).toBe(true);
  expect(findLibraries(new URLSearchParams("mode=docs"))).toEqual(all.filter((s) => !s.live));
  expect(findLibraries(new URLSearchParams("mode=live"))).toEqual(all.filter((s) => s.live > 0));
});
test("every live preview can open from its library and project mode covers every runnable entry", () => {
  const all = findLibraries(new URLSearchParams());
  for (const row of all) expect(row.examples).toHaveLength(row.live);
  const zip = findLibraries(new URLSearchParams("mode=zip&sort=zip"));
  expect(
    zip.every(
      (row, i) => row.projects.length && (!i || row.projects.length <= zip[i - 1].projects.length),
    ),
  ).toBe(true);
  expect(zip.flatMap((row) => row.projects.map((i) => i.id)).sort()).toEqual(
    entries
      .filter((i) => i.tags.includes("project-zip"))
      .map((i) => i.id)
      .sort(),
  );
  expect(findLibraries(new URLSearchParams("mode=zip&q=daypicker"))[0].projects).toHaveLength(4);
  const shadcn = findLibraries(new URLSearchParams("mode=zip&q=shadcn%2Fui"));
  expect(shadcn.some((row) => row.source.id === "amicro")).toBe(true);
  expect(shadcn.some((row) => row.source.id === "shadcn")).toBe(false);
  expect(findLibraries(new URLSearchParams("mode=zip&q=magicui"))).toHaveLength(0);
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
