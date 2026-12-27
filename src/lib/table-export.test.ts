import { expect, test } from "vite-plus/test";
import { readSheet, suggestFields, tableSpec, exportTable } from "./chart-studio";
import { projectFiles } from "./project-archive";
import template from "../showcase/tanstack/data-table/preview.tsx?raw";

const sheet = readSheet(
  "Name,Score,Internal notes\nAtlas,9.5,hidden-only\nWaypoint,-2.5e2,private",
);

test("chooses numeric chart columns even when a spreadsheet contains notes", () => {
  expect(suggestFields(sheet)).toEqual({ label: 0, primary: 1, comparison: -1 });
  expect(suggestFields(readSheet("Score,Team\n2,Alpha"))).toEqual({
    label: 1,
    primary: 0,
    comparison: -1,
  });
  expect(suggestFields(readSheet("Label,Note,Cost\nA,Sent,4"))).toEqual({
    label: 0,
    primary: 2,
    comparison: -1,
  });
  expect(suggestFields(readSheet("Year,Qty,Amount\n2020,3,4"))).toEqual({
    label: 0,
    primary: 1,
    comparison: 2,
  });
});

test("exports only checked columns to both TSX and project ZIP", async () => {
  const spec = tableSpec(sheet, ["Score", "Name"], "Rates </script>{}", 10);
  expect(spec.headers).toEqual(["Name", "Score"]);
  expect(spec.rows).toEqual([
    ["Atlas", "9.5"],
    ["Waypoint", "-2.5e2"],
  ]);
  const code = exportTable(template, spec);
  expect(code).toContain("export default function MyTable()");
  expect(code).toContain("Atlas");
  expect(code).not.toMatch(
    /Horizon|hidden-only|private|Internal notes|<\/script>|function Preview\(/,
  );
  const project = await projectFiles(["tanstack-data-table"], "light", spec);
  expect(project["src/examples/tanstack-data-table.tsx"]).toBe(code);
  expect(JSON.stringify(project)).not.toMatch(/hidden-only|Internal notes/);
  expect(JSON.parse(project["package.json"]).dependencies["@tanstack/react-table"]).toBe("8.21.3");
  await expect(projectFiles(["tanstack-column-chooser"], "dark", spec)).rejects.toThrow();
});

test("preserves text and leading zeros and refuses empty or outdated choices", () => {
  const data = readSheet("ID,Notes\n0003,\n0007,=2+3");
  expect(tableSpec(data, undefined, "", 5).rows).toEqual([
    ["0003", ""],
    ["0007", "=2+3"],
  ]);
  expect(tableSpec(data, ["Notes"], "", 10).rows).toEqual([[""], ["=2+3"]]);
  for (const selected of [[], ["Removed"]])
    expect(() => tableSpec(data, selected, "", 5)).toThrow(/column/);
  expect(() => tableSpec(data, undefined, "", 0)).toThrow(/page size/);
});
