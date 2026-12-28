import { expect, test, vi } from "vite-plus/test";
import { compactPicks, packedPicks, unpackPicks } from "./packed-picks";
import { entries } from "@/data";
import { readShortlist, shortlistLink, toMarkdown } from "./shortlist";

test("sharing includes only requested IDs, in order, without modifying a collection", async () => {
  vi.stubGlobal("window", { location: { origin: "https://example.org" } });
  try {
    const items = [entries[9], entries[0]];
    const url = new URL(shortlistLink(items)!);
    expect([...url.searchParams.keys()]).toEqual(["pick"]);
    const comparison = new URL(shortlistLink(items, true)!);
    expect(comparison.searchParams.get("compare")).toBe("1");
    expect(comparison.searchParams.get("pick")).toBe(url.searchParams.get("pick"));
    expect(url.pathname).toEqual(import.meta.env.BASE_URL);
    expect(readShortlist(url.searchParams.get("pick") + ",unknown," + items[1].id)).toEqual({
      ids: items.map((e) => e.id),
      missing: 1,
    });
    const full = new URL(await compactPicks(shortlistLink(entries)));
    expect(full.href.length).toBeLessThan(500);
    expect(await unpackPicks(packedPicks(full.searchParams)!)).toEqual(
      entries.map((item) => item.id).join(","),
    );
    expect(readShortlist("missing,,unknown")).toEqual({ ids: [], missing: 2 });
  } finally {
    vi.unstubAllGlobals();
  }
});
test("exports source details and one copy of each command, with optional literal notes", () => {
  const items = entries
    .filter((e) => e.source === "numberflow")
    .slice(0, 2)
    .map((e) => ({
      ...e,
      install: "npm i @number-flow/react",
      sourceUrl: "https://example.org/" + e.id,
    }));
  const text = toMarkdown(items);
  expect(text.match(/npm i @number-flow/g)).toHaveLength(1);
  expect(toMarkdown(items, "", "pnpm")).toContain("pnpm add @number-flow/react");
  expect(text).toContain(items[1].sourceUrl);
  expect(text).toContain("MIT");
  expect(text).not.toContain("Project notes");
  expect(toMarkdown(items, "<private>")).toContain("\\<private\\>");
});

test("Markdown includes only opted-in notes matching the current export", () => {
  const item = { ...entries[0], install: "npm install demo", sourceUrl: "https://example.org" };
  const notes = { [item.id]: "Private #1", [entries[1].id]: "Other note" };
  expect(toMarkdown([item])).not.toContain("Private");
  const output = toMarkdown([item], "", "npm", notes);
  expect(output).toContain("Private \\#1");
  expect(output).not.toContain("Other note");
});
