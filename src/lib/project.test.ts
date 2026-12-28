import { expect, test } from "vite-plus/test";
import {
  projectResults,
  builderProject,
  moveExampleTo,
  selectedExamples,
  projectExamples,
  projectPath,
  readProject,
  splitPath,
  sharedSplit,
} from "./project";

test("projects keep ordered, distinct standalone examples and flag incompatible links", () => {
  const { items, missing } = readProject(
    "baseui-switch,shadcn-button,radix-tabs,baseui-switch,unknown",
  );
  expect(missing).toBe(2);
  expect(items.map((item) => item.id)).toEqual(["baseui-switch", "radix-tabs"]);
  const ordered = moveExampleTo(items, 1, 0);
  expect(moveExampleTo(ordered, 0, -1)).toBe(ordered);
  expect(moveExampleTo(ordered, 0, 1)).toEqual(items);
  const url = new URL(projectPath(ordered), "https://example.org");
  expect(readProject(url.searchParams.get("pick")).items.map((item) => item.id)).toEqual([
    "radix-tabs",
    "baseui-switch",
  ]);
  expect(projectPath([])).toBe("/builder");
  expect(readProject(null)).toEqual({ items: [], missing: 0 });
  expect(
    projectExamples.every(
      (item) =>
        item.previewKey &&
        (item.license === "mit" || (item.source === "streamdown" && item.license === "free")),
    ),
  ).toBe(true);
});

test("selection search keeps the absolute position and moves preserve the order of every other item", () => {
  const list = projectExamples;
  const { item, index } = selectedExamples(list, "  PHYSICS amicro  ")[0];
  expect(item.id).toBe("amicro-wave-physics-loader");
  expect(list[index]).toBe(item);
  expect(selectedExamples(list, "#1")).toEqual([{ item: list[0], index: 0 }]);
  expect(selectedExamples(list, "no-match-zzz")).toEqual([]);
  const first = moveExampleTo(list, index, 0);
  expect(first).toEqual([item, ...list.filter((e) => e !== item)]);
  const last = moveExampleTo(first, 0, first.length - 1);
  expect(last.at(-1)).toBe(item);
  expect(moveExampleTo(last, last.length - 1, index)).toEqual(list);
  for (const value of [-1, 0.1, NaN, list.length])
    expect(moveExampleTo(list, index, value)).toBe(list);
});

test("linked projects stay separate even when empty and only append new examples", () => {
  const local = ["baseui-switch", "radix-dialog"];
  expect(builderProject(null, local).items.map((item) => item.id)).toEqual(local);
  for (const empty of ["", "unknown", "shadcn-button"]) {
    const link = builderProject(empty, local);
    expect(link.linked).toBe(true);
    expect(link.items).toEqual([]);
    expect(link.local.map((item) => item.id)).toEqual(local);
  }
  const data = builderProject(
    "radix-dialog,tanstack-data-table,unknown,baseui-switch,radix-tabs",
    local,
  );
  expect(data.missing).toBe(1);
  expect([...data.local, ...data.additions].map((item) => item.id)).toEqual([
    ...local,
    "tanstack-data-table",
    "radix-tabs",
  ]);
  expect(local).toEqual(["baseui-switch", "radix-dialog"]);
});

test("split links reopen only the visible pair and reject invalid or missing components", () => {
  const { items } = readProject("radix-tabs,radix-switch,baseui-tabs,baseui-switch");
  const url = new URL(
    splitPath(items, { first: 3, second: 1, stacked: true, percent: 61 }),
    "https://example.com",
  );
  const params = url.searchParams;
  expect(params.get("pick")).toBe("baseui-switch,radix-switch");
  expect(sharedSplit(params)).toEqual({ first: 0, second: 1, stacked: true, percent: 61 });
  for (const value of ["", "stack-19", "row-81", "x-50", "row-4.5", "row-50bad"]) {
    params.set("split", value);
    expect(sharedSplit(params)).toBeUndefined();
  }
  params.set("split", "row-20");
  expect(sharedSplit(params)?.stacked).toBe(false);
  for (const pick of [
    "",
    "radix-tabs,missing",
    "radix-tabs,radix-tabs",
    "radix-tabs,baseui-switch,radix-switch",
  ]) {
    params.set("pick", pick);
    expect(sharedSplit(params)).toBeUndefined();
  }
});

test("the first set of builder results represents every installable library exactly once", () => {
  const libraries = new Set(projectExamples.map((e) => e.source));
  expect(new Set(projectExamples.slice(0, libraries.size).map((e) => e.source))).toEqual(libraries);
  expect(new Set(projectExamples.map((e) => e.id)).size).toBe(projectExamples.length);
});
test("personal lists preserve their own order and combine with filters", () => {
  const ids = [
    "radix-tabs",
    "unknown",
    "baseui-switch",
    "radix-tabs",
    "radix-checkbox",
    "shadcn-button",
  ];
  const results = (source = "", cat = "", list = ids) =>
    projectResults(projectExamples, source, cat, list).map((item) => item.id);
  expect(results()).toEqual(["radix-tabs", "baseui-switch", "radix-checkbox"]);
  expect(results("radix")).toEqual(["radix-tabs", "radix-checkbox"]);
  expect(results("", "forms")).toEqual(["baseui-switch", "radix-checkbox"]);
  expect(results("radix", "forms")).toEqual(["radix-checkbox"]);
  expect(results("", "", [])).toEqual([]);
  expect(projectResults(projectExamples.slice(0, 2), "", "", ids)).toEqual([]);
});
