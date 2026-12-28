import { expect, test } from "vite-plus/test";
import { tools, toolGroups, toolById } from "@/data/tools";
import { entryById } from "./registry";
import { searchEntries } from "./search";
import { jumpResults } from "./quick-jump";
import { pageTitle } from "./page-title";

test("each tool opens a distinct live preview with artwork and a searchable task", () => {
  expect(toolById.size).toBe(tools.length);
  expect(new Set(tools.map((t) => t.group))).toEqual(new Set(toolGroups));
  for (const tool of tools) {
    expect(entryById.get(tool.id)).toMatchObject({ thumbnail: true, previewKey: tool.id });
    expect(searchEntries(tool.title).some((e) => e.id === tool.id)).toBe(true);
  }
});

test("task search also works in Quick jump and respects scoped and exact searches", () => {
  expect(jumpResults("compare screenshots", false, [], [], [])[0].path).toBe(
    "/tools/kiboui-comparison",
  );
  expect(pageTitle("/tools/kiboui-comparison/")).toBe("Compare screenshots · UI Vault");
  expect(pageTitle("/tools/")).toBe("Tools · UI Vault");
  expect(jumpResults("tools", false, [], [], []).some((r) => r.path === "/tools")).toBe(true);
  expect(searchEntries("pixel diff")[0]?.id).toBe("kiboui-comparison");
  expect(jumpResults("browser mockup", true, [], [], [])[0]?.entry?.id).toBe("magicui-safari");
  expect(searchEntries("@magicui pixel diff").some((e) => e.id === "kiboui-comparison")).toBe(
    false,
  );
  expect(searchEntries('"browser mockup"').some((e) => e.id === "magicui-safari")).toBe(false);
});
