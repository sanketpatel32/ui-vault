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
    expect(short.length).toBeLessThan(2300);
    const params = new URL(short).searchParams;
    expect(params.get("compare")).toBe("1");
    expect(await unpackPicks(packedPicks(params)!)).toBe(ids);
  }
  const small = "https://example.org/ui-vault/?pick=radix-tabs,radix-switch";
  expect(await compactPicks(small)).toBe(small);
  expect(packedPicks(new URL(small).searchParams)).toBeNull();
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
