import { expect, test } from "vite-plus/test";
import { entries } from "@/data";
import { browseResults } from "./browse";
import { readFilters, resetFilters, searchRecovery } from "./search-recovery";

test("a ZIP filter and a scoped query can be relaxed independently with accurate counts", () => {
  const params = new URLSearchParams("q=%40shadcn+button&zip=1&page=7&sort=name");
  const { alternatives } = searchRecovery(params, entries);
  expect(alternatives.map((item) => item.label)).toContain("Remove ZIP filter");
  expect(alternatives.map((item) => item.label)).toContain("Remove @library filters");
  for (const option of alternatives) {
    expect(option.params.has("page")).toBe(false);
    expect(option.params.get("sort")).toBe("name");
    expect(option.count).toBeGreaterThan(0);
    expect(option.count).toBe(browseResults(readFilters(option.params), entries).length);
  }
  expect(params.get("page")).toBe("7");
});

test("recovery respects library boundaries and never suggests another empty list", () => {
  const scope = { source: "shadcn" };
  const params = new URLSearchParams("q=switch&zip=1&tag=project-zip&live=1&view=live");
  const { alternatives } = searchRecovery(params, entries, scope);
  expect(alternatives.map((item) => item.label)).toEqual(["Remove ZIP filter"]);
  const next = alternatives[0].params;
  expect(next.get("view")).toBe("live");
  expect(next.has("tag")).toBe(false);
  expect(next.has("zip")).toBe(false);
  expect(
    browseResults(readFilters(next, scope), entries).every((item) => item.source === "shadcn"),
  ).toBe(true);
});

test("a filter reset preserves the compact share code, while searches can still use local notes", () => {
  const params = new URLSearchParams("pick=i.2.0-1&view=list&q=samplememo&tag=not-real&page=4");
  const pool = entries.slice(0, 2);
  const { alternatives } = searchRecovery(params, pool, {}, { [pool[1].id]: "SampleMemo" });
  expect(alternatives[0].count).toBe(1);
  expect(alternatives[0].params.get("pick")).toBe("i.2.0-1");
  expect(resetFilters(params).toString()).toBe("pick=i.2.0-1&view=list");
});

test("removing a typo in a library scope keeps recognized scopes and quoted terms", () => {
  const params = new URLSearchParams({ q: '@shadcn @no-library "date picker"' });
  const result = searchRecovery(params, entries);
  expect(result.unknown).toBe(true);
  expect(result.alternatives[0].params.get("q")).toBe('@shadcn "date picker"');
  expect(result.alternatives[0].count).toBe(1);
});

test("live view and live-only toggle release together and keep the other filters", () => {
  const params = new URLSearchParams("src=uisdk&view=live&live=1&q=date+picker");
  const { alternatives } = searchRecovery(params, entries);
  const next = alternatives.find((item) => item.label.includes("install-only"))!.params;
  expect(next.toString()).toBe("src=uisdk&q=date+picker");
});
