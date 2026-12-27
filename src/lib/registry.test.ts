import { SPINNERS } from "loading-dev";
import { kits } from "@/data/kits";
import { describe, expect, test, vi } from "vite-plus/test";
import { categories } from "@/data/categories";
import { entries } from "@/data";
import { sources } from "@/data/sources";
import { showcaseLoaders } from "@/showcase";
import {
  categoryBySlug,
  comparisonPartner,
  entriesByCategory,
  installCommands,
  entriesBySource,
  entryById,
  featuredEntries,
  relatedEntries,
  sourceById,
  stats,
} from "./registry";

describe("registry selectors", () => {
  test.each([
    ["skullet", 1],
    ["embla", 4],
    ["tanstack", 5],
    ["headlessui", 15],
  ] as const)("%s demos have covers, working loaders and project downloads", (source, count) => {
    const demos = entriesBySource(source);
    expect(demos.length).toBeGreaterThanOrEqual(count);
    for (const item of demos) {
      expect(item.thumbnail).toBe(true);
      expect(item.tags).toContain("project-zip");
      expect(showcaseLoaders[item.id]).toBeTypeOf("function");
    }
  });
  test("comparison links only accept distinct live registry entries", () => {
    const id = "baseui-switch";
    expect(comparisonPartner(id, "radix-switch")?.id).toBe("radix-switch");
    for (const other of [
      id,
      null,
      "unknown",
      "https://example.com",
      entries.find((e) => !e.previewKey)!.id,
    ])
      expect(comparisonPartner(id, other)).toBeUndefined();
  });
  test("every entry id resolves in entryById", () => {
    expect(entryById.size).toBe(entries.length);
    expect(entryById.get(entries[0].id)?.id).toBe(entries[0].id);
  });

  test("every source/category of every entry is registered", () => {
    for (const e of entries) {
      expect(sourceById.has(e.source), `${e.id} source`).toBe(true);
      expect(categoryBySlug.has(e.category), `${e.id} category`).toBe(true);
    }
  });

  test("entriesByCategory covers every category-defined entry", () => {
    for (const c of categories) {
      const list = entriesByCategory(c.slug);
      expect(list.every((e) => e.category === c.slug)).toBe(true);
    }
  });

  test("entriesBySource only returns that source", () => {
    for (const s of sources.slice(0, 5)) {
      const list = entriesBySource(s.id);
      expect(list.length).toBeGreaterThan(0);
      expect(list.every((e) => e.source === s.id)).toBe(true);
    }
  });

  test("every previewKey resolves to a lazy loader", () => {
    const missing = entries.filter((e) => e.previewKey && !showcaseLoaders[e.previewKey]);
    expect(missing.map((e) => e.id)).toEqual([]);
  });

  test("stats() counts are consistent", () => {
    const s = stats();
    expect(s.entries).toBe(entries.length);
    expect(s.sources).toBe(sources.length);
    expect(s.categories).toBe(categories.length);
    expect(s.livePreviews).toBe(entries.filter((e) => e.previewKey).length);
  });
});

test("batch copying preserves order, removes duplicates and rejects missing commands", async () => {
  const items = entriesBySource("numberflow");
  const rows = items
    .slice(0, 3)
    .map((entry, i) => ({ ...entry, install: i === 1 ? "second" : "first" }));
  const fetch = vi.fn().mockResolvedValue(Response.json(rows));
  vi.stubGlobal("fetch", fetch);
  try {
    expect(await installCommands(items.slice(0, 3))).toBe("first\nsecond");
    await expect(installCommands(items)).rejects.toThrow("Install command unavailable");
    expect(fetch).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});

describe("related/featured", () => {
  test("related entries share the category and exclude the entry itself", () => {
    const withSiblings = entries.find((e) => entriesByCategory(e.category).length > 2);
    expect(withSiblings).toBeDefined();
    const related = relatedEntries(withSiblings!);
    expect(related).not.toContainEqual(expect.objectContaining({ id: withSiblings!.id }));
    expect(related.every((e) => e.category === withSiblings!.category)).toBe(true);
  });

  test("related components prioritize exact alternatives, meaningful titles and focused sections", () => {
    const ids = (id: string) => relatedEntries(entryById.get(id)!).map((item) => item.id);
    expect(ids("shadcn-calendar")[0]).toBe("cossui-calendar");
    expect(ids("arcui-button")).not.toContain("shadcn-button");
    expect(ids("shadcn-chart")).toHaveLength(6);
    expect(
      ids("shadcn-chart")
        .slice(0, 3)
        .every((id) => id.includes("chart")),
    ).toBe(true);
    expect(ids("itshover-arrow-back")[0]).toBe("itshover-arrow-back-up");
    expect(ids("kiboui-kanban")).toContain("kiboui-gantt");
    expect(ids("kiboui-kanban")).not.toContain("kiboui-avatar-stack");
  });

  test("featured entries all carry the featured flag", () => {
    expect(featuredEntries().every((e) => e.featured)).toBe(true);
  });
});

test("starter kits contain distinct entries with thumbnails and demos", () => {
  expect(new Set(kits.map((k) => k.slug)).size).toBe(kits.length);
  for (const kit of kits) {
    const ids = kit.picks.map(([id]) => id);
    expect(ids.length).toBeGreaterThanOrEqual(3);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      const entry = entryById.get(id);
      expect(entry?.previewKey, id).toBeTruthy();
      expect(entry?.thumbnail, id).toBe(true);
    }
  }
});

test("every loading.dev tile references an installed indicator and a real preview", () => {
  const indicators = entriesBySource("loadingdev");
  expect(indicators.map((item) => item.id.slice("loadingdev-".length)).sort()).toEqual(
    Object.keys(SPINNERS).sort(),
  );
  for (const item of indicators) {
    const slug = item.id.slice("loadingdev-".length);
    expect(Object.hasOwn(SPINNERS, slug), slug).toBe(true);
    expect(item.previewKey).toBe(item.id);
  }
});

test("the loader gallery has a still for every available live variant only", () => {
  for (const entry of entriesBySource("genloaders"))
    expect(!!entry.thumbnail, entry.id).toBe(!!entry.previewKey);
});

test("each Its Hover registry icon includes a matching live preview", () => {
  const icons = entriesBySource("itshover");
  expect(icons.length).toBeGreaterThan(0);
  expect(icons.filter((icon) => icon.previewKey !== icon.id).map((icon) => icon.id)).toEqual([]);
});

test("Color Lab has live accent targets and selectable covers", () => {
  const choices = entries.filter((e) => e.tags.includes("accent"));
  expect(choices.length).toBeGreaterThan(0);
  expect(choices.every((e) => e.previewKey && showcaseLoaders[e.previewKey])).toBe(true);
  expect(entries.some((e) => e.thumbnail && e.previewKey)).toBe(true);
});
