import { expect, test } from "vite-plus/test";
import { entries } from "@/data";
import { codeLink, codeRequest, fileKey, lineRange } from "./code-link";

test("source links open the corresponding demo and distinguish local and standalone files", () => {
  const base = new URL("https://example.com/ui-vault/");
  const id = "radix-tabs";
  const link = new URL(codeLink(base, id, "src/examples/radix-tabs.tsx", "8-15"));
  expect(link.pathname).toBe("/ui-vault/component/radix-tabs");
  expect(codeRequest(link.search)).toEqual({ file: "project/radix-tabs.tsx", lines: "8-15" });
  expect(fileKey("../showcase/radix/tabs/preview.tsx")).toBe("local/preview.tsx");
  expect(fileKey("../showcase/itshover/_icons/types.ts")).toBe("local/types.ts");
  expect(codeRequest("?q=private&lines=1-2")).toBeUndefined();
  expect(entries.filter((item) => item.previewKey && item.previewKey !== item.id)).toEqual([]);
});

test("line numbers are inclusive, one-based and bounded by the selected file", () => {
  expect(lineRange("2-2", 2)).toEqual({ first: 2, last: 2 });
  expect(lineRange("1-15", 15)).toEqual({ first: 1, last: 15 });
  for (const value of [
    "",
    "-1-2",
    "0-4",
    "1-99",
    "3-1",
    "1-1-1",
    "1.1-2",
    "1-2&q=x",
    "01-2",
    "1e1-12",
  ])
    expect(lineRange(value, 12)).toBeUndefined();
});
