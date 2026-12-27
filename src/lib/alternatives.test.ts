import { expect, test } from "vite-plus/test";
import { alternativesFor } from "./alternatives";
import { entryById } from "./registry";

test("alternatives prioritize live examples of the same control from another library", () => {
  const button = entryById.get("shadcn-button")!;
  const items = alternativesFor(button);
  expect(items.length).toBeGreaterThan(3);
  expect(items[0].previewKey).toBeTruthy();
  expect(items.some((e) => e.source === "animateui" && e.name.includes("("))).toBe(true);
  expect(items.every((e) => e.source !== button.source && e.category === button.category)).toBe(
    true,
  );
  expect(items.some((e) => e.id === "magicui-shimmer-button")).toBe(false);
  expect(alternativesFor({ ...button, name: "Button (Char)" })).toEqual([]);
  expect(alternativesFor({ ...button, name: "Button", category: "other" })).toEqual([]);
});
