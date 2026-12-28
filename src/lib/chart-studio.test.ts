import { expect, test } from "vite-plus/test";
import { entriesBySource } from "./registry";
import { chartColors, readSheet, chartSpec, exportChart, sampleSheet } from "./chart-studio";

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

test("chart grouping preserves both series and selects ranked groups without editing the sheet", () => {
  const raw = "Location,Sales,Returns\nEast,1,6\nWest,7,1\nEast,3,4\nCentral,4,5";
  const sheet = readSheet(raw);
  for (const [group, value, other] of [
    ["sum", 4, 10],
    ["mean", 2, 5],
    ["min", 1, 4],
    ["max", 3, 6],
  ] as const) {
    const chart = chartSpec("recharts-bar-chart", sheet, fields, "", "#123456", {
      group,
      sort: "desc",
      limit: 0,
    });
    expect(chart.data[0].label).toBe("West");
    expect(chart.data.find((p) => p.label === "East")).toEqual({ label: "East", value, other });
  }
  expect(sheet).toEqual(readSheet(raw));
  const decimals = readSheet("A,B\nx,0.1\nx,0.2");
  expect(
    chartSpec("recharts-donut-chart", decimals, fields, "", "#123456", {
      group: "sum",
      sort: "sheet",
      limit: 0,
    }).data[0].value,
  ).toEqual(0.3);
});

test("counts work without numeric columns and donut limits keep the full total", () => {
  const counts = chartSpec(
    "recharts-line-chart",
    readSheet("Tag,Name\nBlue,Joe\nRed,Mia\nBlue,Cal"),
    fields,
    "",
    "#123456",
    { group: "count", sort: "desc", limit: 0 },
  );
  expect(counts.data).toEqual([
    { label: "Blue", value: 2 },
    { label: "Red", value: 1 },
  ]);
  const sheet = readSheet(
    "Tag,Amount\n" + Array.from({ length: 14 }, (_, i) => "Row" + i + "," + (i + 1)).join("\n"),
  );
  const config = { group: "none", sort: "desc", limit: 5 } as const;
  const pie = chartSpec("recharts-donut-chart", sheet, fields, "", "#123456", config);
  expect(pie.data.map((p) => p.value)).toEqual([14, 13, 12, 11, 55]);
  expect(pie.data.at(-1)?.label).toBe("Other (10)");
  expect(
    chartSpec("recharts-horizontal-bar-chart", sheet, fields, "", "#123456", config).data.map(
      (p) => p.value,
    ),
  ).toEqual([14, 13, 12, 11, 10]);
  expect(() =>
    chartSpec(
      "recharts-horizontal-bar-chart",
      readSheet("A,B\nx,9007199254740991\nx,2"),
      fields,
      "",
      "#123456",
      { ...config, group: "sum" },
    ),
  ).toThrow(/too large/);
});

test("additional chart colors follow plotted positions, avoid repeated defaults and omit unused settings", () => {
  expect(new Set(chartColors(["#8B5CF6", "#2dd4bf"])).size).toBe(8);
  const sheet = readSheet(sampleSheet);
  const chosen = ["#123456", "#abcdef", "#cafeda"];
  const chart = (id: string) =>
    chartSpec("recharts-" + id + "-chart", sheet, fields, "", "#abcdef", undefined, chosen);
  expect(chart("donut").additionalColors).toHaveLength(6);
  expect(chart("donut").additionalColors?.slice(0, 3)).toEqual(chosen);
  expect(chart("horizontal-bar").additionalColors).toBeUndefined();
  expect(chart("area").additionalColors).toEqual(["#123456"]);
  expect(chart("stacked-bar").additionalColors).toEqual(["#123456"]);
  expect(chart("radar").additionalColors).toEqual(["#123456"]);
});
