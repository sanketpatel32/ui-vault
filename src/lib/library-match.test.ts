import { expect, test } from "vite-plus/test";
import { entries } from "@/data";
import { matchLibraries, needLimit, readNeeds, suggestNeeds } from "./library-match";

test("all entries resolve to the same categories and controls as Compare and variants count once", () => {
  const { needs, missing } = readNeeds([
    "radix-tabs",
    "baseui-tabs",
    "baseui-switch",
    "nope",
    "radix-tabs",
  ]);
  expect(needs.map((n) => n.name)).toEqual(["Tabs", "Switch"]);
  expect(missing).toBe(1);
  expect(readNeeds([]).needs).toEqual([]);
  const all = readNeeds(entries.map((e) => e.id));
  expect(all.needs).toHaveLength(needLimit);
  expect(all.missing).toBe(0);
  expect(all.needs.length + all.extra).toBe(suggestNeeds("", []).length);
  expect(suggestNeeds("T abS", [])[0]).toBe(needs[0]);
  expect(suggestNeeds("tab", needs)).not.toContain(needs[0]);
  expect(suggestNeeds("definitelyNotInThisLibrary", [])).toEqual([]);
});

test("matching ranks full libraries first and reports the precise gap for each partial match", () => {
  const { needs } = readNeeds(["radix-switch", "baseui-tabs", "skullet-skeleton"]);
  const rows = matchLibraries(needs, "all", "");
  for (const [i, row] of rows.entries()) {
    expect(row.items.length + row.missing.length).toBe(3);
    expect(new Set(row.items.map((i) => i.source))).toEqual(new Set([row.source.id]));
    if (i) expect(rows[i - 1].items.length).toBeGreaterThanOrEqual(row.items.length);
  }
  for (const id of ["baseui", "radix"]) {
    const row = rows.find((x) => x.source.id === id)!;
    expect(row.items.map((x) => x.id)).toEqual([id + "-switch", id + "-tabs"]);
    expect(row.missing.map((x) => x.name)).toEqual(["Skeleton"]);
  }
  expect(matchLibraries([], "all", "")).toEqual([]);
  expect(matchLibraries(needs, "live", "nonexistent")).toEqual([]);
});

test("preview, project and technology constraints apply to the exact matches", () => {
  const { needs } = readNeeds(["radix-switch", "baseui-tabs", "shadcn-button", "skullet-skeleton"]);
  const live = matchLibraries(needs, "live", "");
  const zip = matchLibraries(needs, "zip", "");
  expect(live.length).toBeGreaterThan(0);
  expect(live.every((row) => row.live === row.items.length)).toBe(true);
  expect(zip.every((row) => row.projects === row.items.length)).toBe(true);
  expect(zip.find((row) => row.source.id === "radix")?.projects).toBe(2);
  const stack = zip[0].source.stack[0];
  expect(matchLibraries(needs, "zip", stack)).toEqual(
    zip.filter((r) => r.source.stack.includes(stack)),
  );
});
