import { describe, expect, test } from "vite-plus/test";
import { entries } from "@/data";
import { liveOnly, browseResults, filterCounts, type BrowseFilters } from "./browse";

const filters = (patch: Partial<BrowseFilters> = {}): BrowseFilters => ({
  q: "",
  src: "",
  lic: "",
  tag: "",
  cat: "",
  sort: "default",
  ...patch,
});

describe("browseResults", () => {
  test("filters the whole ranked result set, even beyond the first page", () => {
    const results = browseResults(filters({ q: "button" }));
    expect(results.length).toBeGreaterThan(24);
    const match = results.slice(24).find((e) => e.previewKey)!;
    const src = match.source;
    expect(browseResults(filters({ q: "button", src, live: true }))).toEqual(
      results.filter((e) => e.source === src && e.previewKey),
    );
  });
  test("project downloads intersect with tags, library, search and saved order", () => {
    const results = browseResults(filters({ zip: true }));
    expect(results).toEqual(entries.filter((item) => item.tags.includes("project-zip")));
    expect(results).toEqual(browseResults(filters({ tag: "project-zip" })));
    expect(
      browseResults(filters({ zip: true, tag: "sorting", src: "tanstack", q: "data table" })).map(
        (e) => e.id,
      ),
    ).toEqual(["tanstack-data-table"]);
    const personal = [...entries].reverse();
    expect(browseResults(filters({ zip: true }), personal)).toEqual([...results].reverse());
    expect(browseResults(filters({ zip: true, src: "shadcn" }))).toEqual([]);
  });
  test("ranks exact names and combines library and component terms", () => {
    expect(browseResults(filters({ q: "split text" }))[0].id).toBe("reactbits-split-text");
    expect(
      browseResults(filters({ q: "shadcn button" })).some((e) => e.id === "shadcn-button"),
    ).toBe(true);
    expect(browseResults(filters({ q: "date picker", src: "shadcn" }))[0].id).toBe(
      "shadcn-date-picker",
    );
  });
  test("sorts within saved results and preserves recent order by default", () => {
    const pool = entries.slice(0, 60).reverse();
    expect(browseResults(filters(), pool)).toEqual(pool);
    const names = browseResults(filters({ sort: "name" }), pool).map((e) => e.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(browseResults(filters({ q: "button" }), [])).toEqual([]);
  });
});

test("facet counts match the results of changing just that filter within the current search", () => {
  const pool = browseResults(filters({ q: "button", live: true }));
  const selected = filters({ stack: "motion", lic: "mit", tag: "button" });
  const counts = filterCounts(pool, selected);
  expect(counts.results).toBeGreaterThan(0);
  expect(counts.results).toBe(browseResults(selected, pool).length);
  for (const key of ["tag", "lic", "cat", "stack"] as const) {
    for (const [value, n] of counts[key]) {
      expect(n).toBe(browseResults({ ...selected, [key]: value }, pool).length);
    }
  }
  expect(counts.stack.get("radix")).toBeGreaterThan(0);
  expect(browseResults({ ...selected, stack: "unknown" }, pool)).toEqual([]);
  expect(filterCounts([], selected).results).toBe(0);
});

test("a note can find the right item inside a collection, respecting filters and membership", () => {
  const pool = entries.slice(0, 5);
  const marker = "ZXQStaging445589";
  const notes = { [pool[3].id]: marker, [entries[8].id]: marker };
  const query = filters({ q: marker.toLowerCase() });
  expect(browseResults(query, pool, notes)).toEqual([pool[3]]);
  expect(browseResults({ ...query, src: "other" }, pool, notes)).toEqual([]);
  expect(browseResults(query, pool)).toEqual([]);
});

test("Live view implies live-only results without replacing previous filters", () => {
  const params = new URLSearchParams("view=live&q=button");
  const list = browseResults(filters({ q: "button", live: liveOnly(params) }));
  expect(list.length).toBeGreaterThan(4);
  expect(list.every((e) => !!e.previewKey)).toBe(true);
  params.set("view", "grid");
  expect(liveOnly(params)).toBe(false);
  params.set("live", "1");
  expect(liveOnly(params)).toBe(true);
});

test("library scopes also restrict private note matches", () => {
  const pool = entries.filter((e) => ["radix-switch", "baseui-switch"].includes(e.id));
  const notes = Object.fromEntries(pool.map((e) => [e.id, "Morning review"]));
  expect(browseResults(filters({ q: "morning @baseui" }), pool, notes).map((e) => e.id)).toEqual([
    "baseui-switch",
  ]);
});
