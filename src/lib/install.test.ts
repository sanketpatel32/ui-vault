import { expect, test } from "vite-plus/test";
import { formatInstall, commandList, commandGroups, managers } from "./install";
import { entries } from "@/data";

test("formats scoped packages, registry URLs and command runners without losing arguments", () => {
  const rest = "shadcn@latest add https://example.org/r/component.json";
  for (const [manager, expected] of [
    ["npm", "npx"],
    ["pnpm", "pnpm dlx"],
    ["yarn", "yarn dlx"],
    ["bun", "bunx"],
  ] as const) {
    expect(formatInstall("npx " + rest, manager)).toBe(expected + " " + rest);
    expect(formatInstall("pnpm dlx " + rest, manager)).toBe(expected + " " + rest);
    expect(formatInstall("npm i @number-flow/react", manager)).toBe(
      (manager === "npm" ? "npm install" : manager + " add") + " @number-flow/react",
    );
  }
  expect(formatInstall("npm install @ui-sdk/react @ui-sdk/core", "pnpm")).toBe(
    "pnpm add @ui-sdk/react @ui-sdk/core",
  );
  expect(formatInstall("pnpm dlx shadcn add @fancy/thing", "npm")).toBe(
    "npx shadcn add @fancy/thing",
  );
});

test("preserves original, unfamiliar or multi-step commands", () => {
  for (const sample of ["npm i x", "pnpm dlx shadcn add y"])
    expect(formatInstall(sample)).toBe(sample);
  for (const manager of managers) {
    for (const sample of [
      "setup x",
      "npm run build",
      "npm install x && npm test",
      "npx foo\nnpm install y",
    ])
      expect(formatInstall(sample, manager)).toBe(sample);
  }
});

test("deduplicates after translation without changing the registry", () => {
  const rows = ["npm install a", "npm i a", "npm install b"].map((install) => ({
    ...entries[0],
    install,
    sourceUrl: "https://example.org/",
  }));
  expect(commandList(rows, "bun")).toEqual(["bun add a", "bun add b"]);
  expect(commandList(rows)).toHaveLength(3);
  expect([...commandGroups(rows, "bun")]).toEqual([
    ["bun add a", rows.slice(0, 2)],
    ["bun add b", [rows[2]]],
  ]);
  expect(() => commandGroups([...rows, { ...rows[1], install: undefined }])).toThrow(
    "Install command unavailable",
  );
});
