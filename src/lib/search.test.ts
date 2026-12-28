import { describe, expect, test } from "vite-plus/test";
import { searchEntries, toggleExactName } from "./search";

describe("searchEntries", () => {
  test("blank query returns nothing", () => {
    expect(searchEntries("")).toEqual([]);
    expect(searchEntries("   ")).toEqual([]);
  });

  test("finds an entry by exact name", () => {
    const results = searchEntries("SplitText");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe("reactbits-split-text");
  });

  test("matches on source name", () => {
    const results = searchEntries("magicui");
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((e) => e.source === "magicui")).toBe(true);
  });

  test("recognizes a library and a spaced component name together", () => {
    expect(searchEntries("react bits blur text")[0].id).toBe("reactbits-blur-text");
    expect(searchEntries("shimer button")[0].name).toBe("Shimmer Button");
  });

  test("a named library wins over mentions in other libraries' metadata", () => {
    expect(searchEntries("base ui switch")[0].id).toBe("baseui-switch");
    expect(searchEntries("switch base ui")[0].id).toBe("baseui-switch");
    expect(searchEntries("radix switch")[0].id).toBe("radix-switch");
    expect(searchEntries("shadcn/ui button")[0].id).toBe("shadcn-button");
  });

  test("library scopes combine, accept aliases and never leak fuzzy results", () => {
    const both = searchEntries("switch @base-ui @radix");
    expect(
      both
        .slice(0, 2)
        .map((e) => e.id)
        .sort(),
    ).toEqual(["baseui-switch", "radix-switch"]);
    expect(both.every((entry) => ["baseui", "radix"].includes(entry.source))).toBe(true);
    expect(searchEntries("@shadcn/ui", 2)).toHaveLength(2);
    expect(searchEntries("@baseui", 3).every((e) => e.source === "baseui")).toBe(true);
    expect(searchEntries("@magicui shimer button", 1)[0].name).toBe("Shimmer Button");
    expect(searchEntries("@unknown switch")).toEqual([]);
    expect(searchEntries("@baseui @unknown switch")).toEqual([]);
  });

  test("runnable matches lead within a relevance tier, even when limited", () => {
    for (const query of ["date picker", '"date picker"']) {
      const hits = searchEntries(query);
      expect(searchEntries(query, 1)[0].id).toBe("daypicker-date-picker");
      expect(hits.slice(0, 3).every((entry) => entry.previewKey)).toBe(true);
      expect(hits.findIndex((entry) => entry.id === "uisdk-date-picker")).toBeGreaterThan(2);
    }
    expect(searchEntries("date picker @uisdk", 1)[0].id).toBe("uisdk-date-picker");
    expect(
      searchEntries("date picker").findIndex((item) => item.id === "daypicker-date-range-picker"),
    ).toBeGreaterThan(5);
  });

  test("respects the limit", () => {
    expect(searchEntries("button", 5).length).toBeLessThanOrEqual(5);
  });

  test("quoted controls exclude description matches and survive a library-scoped round trip", () => {
    const query = toggleExactName("switch @baseui @radix");
    expect(query).toBe('@baseui @radix "switch"');
    expect(
      searchEntries(query)
        .map((item) => item.id)
        .sort(),
    ).toEqual(["baseui-switch", "radix-switch"]);
    expect(toggleExactName(query)).toBe("@baseui @radix switch");
    expect(searchEntries('"switc"')).toEqual([]);
    expect(searchEntries('"date picker" @shadcn')[0].id).toBe("shadcn-date-picker");
  });

  test("single character uses prefix matching", () => {
    const results = searchEntries("b");
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((e) => e.name.toLowerCase().startsWith("b"))).toBe(true);
  });
});
