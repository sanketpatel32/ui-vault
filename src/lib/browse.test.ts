import { describe, expect, test } from "vite-plus/test";
import { entries } from "@/data";
import { browseResults, type BrowseFilters } from "./browse";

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
