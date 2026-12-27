import { expect, test } from "vite-plus/test";
import { fullEntries } from "@/data/all";
import { entries } from "@/data";
import { packSummaries, unpackSummaries } from "@/data/summary-format";

test("the bundled catalog retains every source field, preview and cover in registry order", () => {
  const covers = import.meta.glob("../../public/covers/*.webp", {
    query: "?url",
    import: "default",
  });
  expect(Object.keys(covers).length).toBeGreaterThan(0);
  const expected = fullEntries.map(({ sourceUrl: _url, install: _install, ...entry }) =>
    Object.hasOwn(covers, "../../public/covers/" + entry.id + ".webp")
      ? { ...entry, thumbnail: true }
      : entry,
  );
  expect(entries).toEqual(expected);
});

test("repeated metadata never aliases tags, drops custom preview keys or changes order", () => {
  const first = { ...entries[0], id: "example-first", previewKey: "shared-demo" };
  const second = { ...first, id: "example-second" };
  const packed = packSummaries([first, second]);
  expect(packed.groups.length).toBe(1);
  const restored = unpackSummaries(JSON.parse(JSON.stringify(packed)));
  expect(restored).toStrictEqual([first, second]);
  expect(restored[0].tags).not.toBe(restored[1].tags);
  const summary = packSummaries(entries);
  expect(JSON.stringify(summary).length).toBeLessThan(JSON.stringify(entries).length);
});
