import { expect, test } from "vite-plus/test";
import { entriesBySource } from "./registry";
import { readSheet, chartSpec, exportChart, sampleSheet } from "./chart-studio";

const fields = { label: 0, primary: 1, comparison: 2 };
function spec(text: string, kind = "line-chart") {
  return chartSpec("recharts-" + kind, readSheet(text), fields, "Quarterly sales", "#22aa99");
}

test("handles spreadsheet rows, quoted separators, BOM, negative and scientific values", () => {
  expect(spec('\uFEFFCity,Sales,Returns\r\n"Paris, FR",-2,2.5e2').data).toEqual([
    { label: "Paris, FR", value: -2, other: 250 },
  ]);
  expect(spec("City\tSales\tReturns\nLeeds\t2\t0").data).toEqual(
    spec("City;Sales;Returns\nLeeds;2;0").data,
  );
  expect(spec("Place,Sales\nLondon,100", "donut-chart").comparison).toBeUndefined();
});
test("invalid rows and chart-specific limits stop export", () => {
  for (const bad of [
    "",
    "A,A,C\nX,1,2",
    "A,B,C\nX,2",
    "A,B,C\nX,,2",
    "A,B,C\nX,0x10,2",
    'A,B,C\n"X,1,2',
    "A,B,C\nX,Infinity,1",
  ])
    expect(() => spec(bad)).toThrow();
  expect(() => spec("A,B\nx,-4", "donut-chart")).toThrow(/nonnegative/);
  expect(() => spec("A,B\nx,0", "donut-chart")).toThrow(/greater than zero/);
  expect(() => spec("A,B,C\nx,1,2", "radar-chart")).toThrow(/3 to 12/);
  expect(() => readSheet("A,B\n" + "x,1\n".repeat(101))).toThrow(/100/);
});
test("every registry chart exports its actual implementation and only mapped values", () => {
  const templates = import.meta.glob<string>("../showcase/recharts/*/preview.tsx", {
    query: "?raw",
    import: "default",
    eager: true,
  });
  const charts = entriesBySource("recharts");
  expect(Object.keys(templates)).toHaveLength(charts.length);
  for (const chart of charts) {
    const source = templates["../showcase/" + chart.id.replace("-", "/") + "/preview.tsx"];
    const config = chartSpec(
      chart.id,
      readSheet(sampleSheet),
      fields,
      'Hello "</script>{x}',
      "#33abcd",
    );
    const code = exportChart(source, config);
    expect(code).toContain("export function Chart");
    expect(code).toContain("export default function MyChart()");
    expect(code).not.toContain("</script>");
    expect(code).not.toContain("function Preview()");
    expect(code).toContain("#33abcd");
  }
  const sheet = readSheet("Email,Visits,Name\nprivate@example.org,22,Blue");
  const result = chartSpec(
    "recharts-line-chart",
    sheet,
    { label: 2, primary: 1, comparison: -1 },
    "",
    "#123abc",
  );
  expect(JSON.stringify(result)).not.toContain("private@example.org");
});
