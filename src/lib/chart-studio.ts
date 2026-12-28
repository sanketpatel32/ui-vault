import { parse } from "csv-parse/browser/esm/sync";

export const maxSheetSize = 65536;
export const sampleSheet =
  "Day,Visitors,Returning\nMon,42,18\nTue,56,34\nWed,35,15\nThu,65,35\nFri,58,23\nSat,87,49\nSun,76,40";

export interface ChartSpec {
  title: string;
  primary: string;
  comparison?: string;
  accent: string;
  additionalColors?: string[];
  data: { label: string; value: number; other?: number }[];
}

export type TableSpec = ReturnType<typeof readSheet> & { title: string; pageSize: number };
export const tableSizes = [5, 10, 25, 50];

export function tableSpec(
  sheet: ReturnType<typeof readSheet>,
  selected: string[] | undefined,
  title: string,
  pageSize: number,
): TableSpec {
  if (!tableSizes.includes(pageSize)) throw Error("Choose a supported page size.");
  const indices = sheet.headers.flatMap((h, i) => (!selected || selected.includes(h) ? [i] : []));
  if (!indices.length) throw Error("Include at least one column.");
  return {
    title: title.trim() || "Data table",
    pageSize,
    headers: indices.map((i) => sheet.headers[i]),
    rows: sheet.rows.map((row) => indices.map((i) => row[i])),
  };
}

export interface Fields {
  label: number;
  primary: number;
  comparison: number;
}

export function readSheet(text: string) {
  if (!text.trim()) throw Error("Paste a header row followed by your data.");
  if (text.length > maxSheetSize) throw Error("Use up to 65,536 characters.");
  const first = text.split(/\r?\n/, 1)[0];
  const delimiter = first.includes("\t")
    ? "\t"
    : first.includes(";") && !first.includes(",")
      ? ";"
      : ",";
  let cells: string[][];
  try {
    cells = parse(text, {
      delimiter,
      bom: true,
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
    });
  } catch {
    throw Error("Check the quotes and separators in your table.");
  }
  const [headers, ...rows] = cells;
  if (!headers || headers.length < 2 || headers.length > 20)
    throw Error("Use 2 to 20 columns, including a label and a value.");
  if (!rows.length || rows.length > 100) throw Error("Add 1 to 100 rows below the headers.");
  if (
    headers.some((name) => !name.trim()) ||
    new Set(headers.map((s) => s.trim().toLowerCase())).size !== headers.length
  )
    throw Error("Give each column a unique, nonempty header.");
  const bad = rows.findIndex((row) => row.length !== headers.length);
  if (bad >= 0)
    throw Error(
      "Row " + (bad + 2) + " needs " + headers.length + " cells. Found " + rows[bad].length + ".",
    );
  return { headers, rows };
}

export function singleSeries(id: string) {
  return id === "recharts-donut-chart" || id === "recharts-horizontal-bar-chart";
}

function chartNumber(text: string) {
  const value = text.trim();
  const amount = Number(value);
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(value) &&
    Number.isFinite(amount) &&
    Math.abs(amount) <= Number.MAX_SAFE_INTEGER
    ? amount
    : undefined;
}

export function suggestFields({ headers, rows }: ReturnType<typeof readSheet>): Fields {
  const numbers = headers.flatMap((_, i) =>
    rows.every((row) => chartNumber(row[i]) !== undefined) ? [i] : [],
  );
  const label = numbers.length === 1 && numbers[0] === 0 ? 1 : 0;
  const values = numbers.filter((i) => i !== label);
  return {
    label,
    primary: values[0] ?? 1,
    comparison: headers.length === 3 ? (values[1] ?? -1) : -1,
  };
}

export const groupModes = {
  none: "Keep each row",
  sum: "Sum by label",
  mean: "Average by label",
  min: "Minimum by label",
  max: "Maximum by label",
  count: "Count rows by label",
};
export const sortModes = {
  sheet: "Spreadsheet order",
  desc: "Highest value first",
  asc: "Lowest value first",
  label: "Label A–Z",
};
export const rowLimits = [0, 5, 8, 10, 12, 20, 50];
export type ChartLayout = {
  group: keyof typeof groupModes;
  sort: keyof typeof sortModes;
  limit: number;
};
export const originalLayout: ChartLayout = { group: "none", sort: "sheet", limit: 0 };

function aggregate(values: number[], group: ChartLayout["group"]) {
  if (group === "min") return Math.min(...values);
  if (group === "max") return Math.max(...values);
  if (group === "count") return values.length;
  const sum = values.reduce((n, value) => n + value, 0);
  const result = group === "mean" ? sum / values.length : sum;
  if (Math.abs(result) > Number.MAX_SAFE_INTEGER)
    throw Error("Grouped values are too large to plot accurately.");
  return Number.isInteger(result) ? result : Number(result.toPrecision(15));
}

function arrange(rows: ChartSpec["data"], { group, sort, limit }: ChartLayout, donut: boolean) {
  let points = rows;
  if (group !== "none") {
    const groups = new Map<string, ChartSpec["data"]>();
    for (const row of rows) {
      const existing = groups.get(row.label);
      if (existing) existing.push(row);
      else groups.set(row.label, [row]);
    }
    points = Array.from(groups, ([label, groupRows]) => ({
      label,
      value: aggregate(
        groupRows.map((row) => row.value),
        group,
      ),
      ...(groupRows[0].other === undefined
        ? {}
        : {
            other: aggregate(
              groupRows.map((row) => row.other!),
              group,
            ),
          }),
    }));
  }
  if (sort === "label")
    points.sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  if (sort === "desc") points.sort((a, b) => b.value - a.value);
  if (sort === "asc") points.sort((a, b) => a.value - b.value);
  if (!limit || points.length <= limit) return points;
  // Keep the full denominator for percentages when a slice cap is applied.
  if (donut) {
    const kept = points.slice(0, limit - 1);
    const rest = points.slice(limit - 1);
    let label = "Other (" + rest.length + ")";
    while (kept.some((point) => point.label === label)) label += "*";
    return [
      ...kept,
      {
        label,
        value: aggregate(
          rest.map((p) => p.value),
          "sum",
        ),
      },
    ];
  }
  return points.slice(0, limit);
}

export const chartDefaults = [
  "#38bdf8",
  "#f59e0b",
  "#8b5cf6",
  "#2dd4bf",
  "#f472b6",
  "#84cc16",
  "#fb7185",
  "#a3a3a3",
];

// Keep explicit assignments in plot order. Fill any remaining slices without
// repeating a chosen color, even when a preset matches a later slice.
export function chartColors(chosen: string[]) {
  const colors = chosen.map((color) => color.toLowerCase());
  const fallback = [...chartDefaults.slice(1), "#818cf8", chartDefaults[0]];
  return [...colors, ...fallback.filter((color) => !colors.includes(color))].slice(0, 8);
}

export function chartSpec(
  id: string,
  sheet: ReturnType<typeof readSheet>,
  fields: Fields,
  title: string,
  accent: string,
  layout: ChartLayout = originalLayout,
  additionalColors: string[] = [],
): ChartSpec {
  const { headers, rows } = sheet;
  const { label, primary } = fields;
  const count = layout.group === "count";
  const secondary = count || singleSeries(id) ? -1 : fields.comparison;
  if (!headers[label] || (!count && !headers[primary]) || (secondary !== -1 && !headers[secondary]))
    throw Error("Choose columns from this table.");
  if (!count && (label === primary || secondary === label || secondary === primary))
    throw Error("Use different columns for labels and values.");
  if (secondary === -1 && (id === "recharts-composed-chart" || id === "recharts-stacked-bar-chart"))
    throw Error(
      count
        ? "Choose a single-series chart or change how rows are grouped."
        : "Choose a second value column for this chart.",
    );
  const donut = id === "recharts-donut-chart";
  const radar = id === "recharts-radar-chart";
  const values = rows.map((row, index) => {
    const key = row[label].trim();
    if (!key) throw Error("Add a label to row " + (index + 2) + ".");
    function number(col: number) {
      const amount = chartNumber(row[col]);
      if (amount === undefined)
        throw Error("Row " + (index + 2) + " needs a number in “" + headers[col] + "”.");
      if (amount < 0 && (donut || radar || id === "recharts-stacked-bar-chart"))
        throw Error("Use nonnegative values for this chart.");
      return amount;
    }
    return {
      label: key,
      value: count ? 1 : number(primary),
      ...(secondary === -1 ? {} : { other: number(secondary) }),
    };
  });
  const data = arrange(values, layout, donut);
  if (donut && data.length > 8)
    throw Error("Use up to 8 slices. Group repeated labels or set a limit of 5 or 8.");
  if (radar && (data.length < 3 || data.length > 12))
    throw Error("Use 3 to 12 rows for a radar chart. Try grouping or limiting the results.");
  if (id === "recharts-horizontal-bar-chart" && data.length > 12)
    throw Error("Use up to 12 horizontal bars. Group labels or choose a smaller limit.");
  if (donut && data.every((point) => point.value === 0))
    throw Error("At least one donut slice must be greater than zero.");
  const summary = {
    none: "",
    count: "",
    sum: "Total ",
    mean: "Average ",
    min: "Minimum ",
    max: "Maximum ",
  }[layout.group];
  return {
    title: title.trim() || (count ? "Count by " + headers[label] : summary + headers[primary]),
    accent,
    ...(donut || secondary !== -1
      ? {
          additionalColors: chartColors([accent, ...additionalColors]).slice(
            1,
            donut ? data.length : 2,
          ),
        }
      : {}),
    primary: count ? "Count" : headers[primary],
    ...(secondary === -1 ? {} : { comparison: headers[secondary] }),
    data,
  };
}

// Only emit the columns included in the preview. Serialize cell content as data, never JSX.
function settingsJson(spec: ChartSpec | TableSpec) {
  return JSON.stringify(spec, null, 2).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e");
}

export function exportTable(template: string, spec: TableSpec) {
  const cut = template.indexOf("const sample: TableProps =");
  if (cut < 0) throw Error("This example cannot be exported.");
  return (
    template.slice(0, cut) +
    "const settings: TableProps = " +
    settingsJson(spec) +
    ";\n\nexport default function MyTable() {\n  return <DataTable {...settings} />;\n}\n"
  );
}

export function exportChart(template: string, spec: ChartSpec) {
  const cut = template.indexOf("export default function Preview()");
  if (cut < 0) throw Error("This example cannot be exported.");
  const config = settingsJson(spec);
  return (
    template.slice(0, cut) +
    "const settings: ChartProps = " +
    config +
    ";\n\nexport default function MyChart() {\n  return <Chart {...settings} />;\n}\n"
  );
}
