import { expect, test } from "vite-plus/test";
import {
  projectResults,
  builderProject,
  moveExample,
  projectExamples,
  projectPath,
  readProject,
} from "./project";

test("projects keep ordered, distinct standalone examples and flag incompatible links", () => {
  const { items, missing } = readProject(
    "baseui-switch,shadcn-button,radix-tabs,baseui-switch,unknown",
  );
  expect(missing).toBe(2);
  expect(items.map((item) => item.id)).toEqual(["baseui-switch", "radix-tabs"]);
  const ordered = moveExample(items, 1, -1);
  expect(moveExample(ordered, 0, -1)).toBe(ordered);
  expect(moveExample(ordered, 0, 1)).toEqual(items);
  const url = new URL(projectPath(ordered), "https://example.org");
  expect(readProject(url.searchParams.get("pick")).items.map((item) => item.id)).toEqual([
    "radix-tabs",
    "baseui-switch",
  ]);
  expect(projectPath([])).toBe("/builder");
  expect(readProject(null)).toEqual({ items: [], missing: 0 });
  expect(projectExamples.every((item) => item.previewKey && item.license === "mit")).toBe(true);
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
