import { expect, test } from "vite-plus/test";
import { entries } from "@/data";
import { compactPicks, packedPicks, unpackPicks } from "./packed-picks";

test("compact links preserve the exact order, filters and full runnable catalog", async () => {
  const groups = [
    entries.filter((e) => e.tags.includes("project-zip")),
    entries.filter((e) => e.source === "itshover").reverse(),
  ];
  for (const items of groups) {
    const ids = items.map((item) => item.id).join(",");
    const link =
      "https://example.org/ui-vault/builder?" + new URLSearchParams({ pick: ids, compare: "1" });
    const short = await compactPicks(link);
    expect(short.length).toBeLessThan(240);
    expect(short).toContain("pick=i.");
    const params = new URL(short).searchParams;
    expect(params.get("compare")).toBe("1");
    expect(await unpackPicks(packedPicks(params)!)).toBe(ids);
  }
  const small = "https://example.org/ui-vault/?pick=radix-tabs,radix-switch";
  expect(await compactPicks(small)).toBe(small);
  expect(packedPicks(new URL(small).searchParams)).toBeNull();
});

test("stable positions keep saved links valid in either direction", async () => {
  expect(await unpackPicks("i.4.0-1.3-2")).toBe(
    "reactbits-split-text,reactbits-blur-text,reactbits-decrypted-text,reactbits-glitch-text",
  );
  const all = (await import("@/data/selection-ids.generated.txt?raw")).default
    .trim()
    .split(/\r?\n/);
  expect(new Set(all).size).toBe(all.length);
  expect(all[3256]).toBe("panels-resizable-editor");
  const { indexedPicks } = await import("./pick-index");
  for (let i = 0; i < entries.length; i += 50) {
    const selection = entries
      .slice(i, i + 50)
      .map((item) => item.id)
      .join(",");
    expect(await unpackPicks(indexedPicks(selection)!)).toBe(selection);
  }
});

test("older deflate links still open", async () => {
  const ids = "radix-tabs,radix-switch";
  const bytes = await new Response(
    new Blob([ids]).stream().pipeThrough(new CompressionStream("deflate")),
  ).arrayBuffer();
  const code = btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  expect(await unpackPicks(packedPicks(new URLSearchParams("pick=z." + code))!)).toBe(ids);
});

test("reject incomplete, unknown or oversized position ranges", async () => {
  for (const code of [
    "i.",
    "i.2.0",
    "i.1.0-1",
    "i.1.1000",
    "i.2.0--1",
    "i.0.",
    "i.1.-1",
    "i.1.0!",
    "i.1000.0-zzz",
    "i.4.0-1.1-2",
    "i.2.0.0",
    "i.1.0.".repeat(1100),
  ])
    await expect(unpackPicks(code)).rejects.toThrow();
});

test("bad compact links cannot expand into arbitrary URL parameters or oversized lists", async () => {
  for (const code of ["", "BAD+VALUE", "abcdef", "z".repeat(7201)])
    await expect(unpackPicks(code)).rejects.toThrow();
  for (const invalid of ["radix-tabs&query=hidden", "a".repeat(7201), "radix-tabs,"]) {
    const response = new Response(
      new Blob([invalid]).stream().pipeThrough(new CompressionStream("deflate")),
    );
    const code = btoa(String.fromCharCode(...new Uint8Array(await response.arrayBuffer())))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "");
    await expect(unpackPicks(code)).rejects.toThrow();
  }
});
