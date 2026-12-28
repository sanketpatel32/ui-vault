import { expect, test, vi } from "vite-plus/test";
import { fullEntries } from "@/data/all";
import { formatInstall, managers } from "./install";
import { expandReferences, indexReferences, matchReferences, reviewMatches } from "./import-list";

const lookup = indexReferences(fullEntries);

test("all registry URLs and package manager formats resolve to the original component", () => {
  const failed: string[] = [];
  for (const item of fullEntries) {
    const refs = [
      item.sourceUrl,
      ...managers.map((manager) => formatInstall(item.install!, manager)),
    ];
    for (const ref of refs) {
      const { choices, missing } = lookup(ref);
      if (missing.length || !choices.some((c) => c.item.id === item.id))
        failed.push(item.id + " " + ref);
    }
  }
  expect(failed).toEqual([]);
});

test("multi-item commands, docs, raw registry URLs and IDs deduplicate in insertion order", () => {
  const result = lookup(
    [
      "$ pnpm  dlx shadcn@latest add button input missing-button",
      "https://ui.shadcn.com/docs/components/card/?tab=preview#examples",
      "shadcn-button",
      "https://itshover.com/r/arrow-back-icon.json",
      "bunx shadcn add @magicui/dock",
      "shadcn-input",
    ].join("\r\n"),
  );
  expect(result.choices.map((c) => c.item.id)).toEqual([
    "shadcn-button",
    "shadcn-input",
    "shadcn-card",
    "itshover-arrow-back",
    "magicui-dock",
  ]);
  expect(result.choices.every((c) => c.exact)).toBe(true);
  expect(result.missing).toEqual(["missing-button"]);
});

test("a shared package needs a choice and explicit matches stay selected", () => {
  const result = lookup("npm install loading-dev\nloadingdev-arc\nyarn add loading-dev");
  expect(result.choices).toHaveLength(fullEntries.filter((e) => e.source === "loadingdev").length);
  expect(result.choices.filter((e) => e.exact).map((c) => c.item.id)).toEqual(["loadingdev-arc"]);
  const shared = lookup("https://generativeloaders.com/#loaders");
  expect(shared.choices.length).toBeGreaterThan(1);
  expect(shared.choices.every((c) => !c.exact)).toBe(true);
});

test("review filters distinguish explicit references from shared package variants", () => {
  const { choices } = lookup("shadcn-button\nnpm install loading-dev\nloadingdev-orbit");
  expect(reviewMatches(choices, "", "exact").map((c) => c.item.id)).toEqual([
    "shadcn-button",
    "loadingdev-orbit",
  ]);
  const ambiguous = reviewMatches(choices, "", "multiple");
  expect(ambiguous).toHaveLength(choices.length - 2);
  expect(reviewMatches(choices, "ORBIT loading.dev", "multiple")).toEqual([]);
  expect(reviewMatches(choices, " ORBIT  loading.dev ", "").map((c) => c.item.id)).toEqual([
    "loadingdev-orbit",
  ]);
  expect(reviewMatches(choices, "", "")).toEqual(choices);
});

test("UI Vault links restore known component IDs and ignore unrelated origins or shell syntax", () => {
  const base = "https://sanketpatel32.github.io/ui-vault/";
  const untrusted = [
    "https://example.org/component/shadcn-button",
    "npx shadcn add input && echo nope",
    "javascript:alert(1)",
  ];
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  try {
    const result = lookup(
      [
        base + "component/magicui-dock",
        base + "playground/shadcn-input?w=480",
        base + "?pick=shadcn-button%2Cmagicui-dock%2Cretired",
        ...untrusted,
      ].join("\n"),
    );
    expect(result.choices.map((c) => c.item.id)).toEqual([
      "magicui-dock",
      "shadcn-input",
      "shadcn-button",
    ]);
    expect(result.missing).toEqual(["retired", ...untrusted]);
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});

test("a selection-only import needs no network or source records", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  try {
    const result = await matchReferences(
      "https://sanketpatel32.github.io/ui-vault/builder?pick=i.2.1-0\nreactbits-split-text",
    );
    expect(result.choices.map((c) => c.item.id)).toEqual([
      "reactbits-blur-text",
      "reactbits-split-text",
    ]);
    expect(result.choices.every((c) => c.exact)).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});

test("import compact links in order and keep broken or foreign links unmatched", async () => {
  const root = "https://sanketpatel32.github.io/ui-vault/";
  const bad = [
    root + "?pick=i.2.0",
    "https://example.com/?pick=i.2.0-1",
    root + "builder?pick=z.bad!",
  ];
  const input = ["shadcn-button", root + "builder?pick=i.2.1-0", root + "?pick=i.2.1-2", ...bad];
  const result = lookup(await expandReferences(input.join("\n")));
  expect(result.choices.map((c) => c.item.id)).toEqual([
    "shadcn-button",
    "reactbits-blur-text",
    "reactbits-split-text",
    "reactbits-glitch-text",
  ]);
  expect(result.missing).toEqual(bad);
});

test("starter kit links import only the selected components, including replacements", () => {
  const url = "https://sanketpatel32.github.io/ui-vault/kits/checkout";
  expect(lookup(url).choices).toHaveLength(6);
  const changed = lookup(
    url + "?swap=shadcn-calendar:kiboui-calendar&pick=kiboui-calendar,shadcn-field",
  );
  expect(changed.choices.map((c) => c.item.id)).toEqual(["kiboui-calendar", "shadcn-field"]);
  expect(changed.missing).toEqual([]);
  expect(lookup(url + "?pick=").choices).toEqual([]);
});
