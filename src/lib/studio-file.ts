import {
  chartSpec,
  maxSheetSize,
  readSheet,
  singleSeries,
  tableSizes,
  tableSpec,
  type Fields,
  type ChartLayout,
  groupModes,
  sortModes,
  rowLimits,
} from "./chart-studio";
import { entryById } from "./registry";

export interface StudioDraft {
  text: string;
  chart: string;
  table: boolean;
  title: string;
  tableTitle: string;
  accent: string;
  additionalColors?: string[];
  fields: Fields;
  pageSize: number;
  included?: string[];
  layout?: ChartLayout;
}

const format = "ui-vault-chart-studio";
const version = 1;
export const maxStudioFile = 1024 * 1024;

export function studioFile(draft: StudioDraft, template: boolean) {
  const { text, chart, table, title, tableTitle, accent, fields, pageSize, included } = draft;
  if (!template) {
    if (text.length > maxSheetSize)
      throw Error("Shorten the spreadsheet to 65,536 characters before saving.");
    return JSON.stringify({
      format,
      version,
      kind: "draft",
      layout: draft.layout,
      text,
      chart,
      table,
      title,
      tableTitle,
      accent,
      additionalColors: draft.additionalColors,
      fields,
      pageSize,
      included,
    });
  }
  // Never serialize a preview spec here. It includes the user's rows.
  const sheet = readSheet(text);
  if (table) {
    const { headers } = tableSpec(sheet, included, tableTitle, pageSize);
    return JSON.stringify({ format, version, kind: "table", headers, title: tableTitle, pageSize });
  }
  const { primary, comparison } = chartSpec(chart, sheet, fields, title, accent, draft.layout);
  return JSON.stringify({
    format,
    version,
    kind: "chart",
    layout: draft.layout,
    chart,
    title,
    accent,
    additionalColors: draft.additionalColors,
    label: sheet.headers[fields.label],
    primary: draft.layout?.group === "count" ? undefined : primary,
    comparison,
  });
}

function validTitle(value: unknown): value is string {
  return typeof value === "string" && value.length <= 100;
}
function validColumn(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "" && value.length <= maxSheetSize;
}
function validHeaders(value: unknown, allowEmpty = false): value is string[] {
  return (
    Array.isArray(value) &&
    (allowEmpty || value.length > 0) &&
    value.length <= 20 &&
    value.every(validColumn) &&
    new Set(value).size === value.length &&
    value.join("").length <= maxSheetSize
  );
}
function validIndex(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < 20;
}
function validFields(value: unknown): value is Fields {
  return (
    !!value &&
    typeof value === "object" &&
    "label" in value &&
    validIndex(value.label) &&
    "primary" in value &&
    validIndex(value.primary) &&
    "comparison" in value &&
    (value.comparison === -1 || validIndex(value.comparison))
  );
}

function readLayout(raw: unknown): ChartLayout | undefined {
  if (raw === undefined) return;
  if (
    raw &&
    typeof raw === "object" &&
    "group" in raw &&
    typeof raw.group === "string" &&
    Object.hasOwn(groupModes, raw.group) &&
    "sort" in raw &&
    typeof raw.sort === "string" &&
    Object.hasOwn(sortModes, raw.sort) &&
    "limit" in raw &&
    typeof raw.limit === "number" &&
    rowLimits.includes(raw.limit)
  )
    return {
      group: raw.group as ChartLayout["group"],
      sort: raw.sort as ChartLayout["sort"],
      limit: raw.limit,
    };
  throw Error("Invalid chart grouping, sort order or limit.");
}

export function readStudioFile(input: string, current: StudioDraft) {
  const data: unknown = JSON.parse(input);
  const invalid = "Choose a Chart Studio draft or template.";
  if (!data || typeof data !== "object") throw Error(invalid);
  const {
    format: fileFormat,
    version: fileVersion,
    kind,
    text,
    chart,
    table,
    title,
    tableTitle,
    accent,
    fields,
    pageSize,
    included,
    headers,
    label,
    primary,
    comparison,
  } = data as Record<string, unknown>;
  if (fileFormat !== format || fileVersion !== version || !validTitle(title)) throw Error(invalid);

  if (kind === "table" || kind === "draft") {
    if (typeof pageSize !== "number" || !tableSizes.includes(pageSize))
      throw Error("Invalid table page size.");
    if (kind === "table") {
      if (!validHeaders(headers)) throw Error("Invalid table columns.");
      const sheet = readSheet(current.text);
      const names = headers.map((name) => sheet.headers[columnIndex(sheet.headers, name)]);
      return {
        draft: { ...current, table: true, tableTitle: title, pageSize, included: names },
        template: true,
      };
    }
  }

  if (
    typeof chart !== "string" ||
    entryById.get(chart)?.source !== "recharts" ||
    typeof accent !== "string" ||
    !/^#[a-f0-9]{6}$/i.test(accent)
  )
    throw Error("Invalid chart or color.");
  const additionalColors = "additionalColors" in data ? data.additionalColors : undefined;
  if (
    additionalColors !== undefined &&
    (!Array.isArray(additionalColors) ||
      additionalColors.length > 7 ||
      additionalColors.some(
        (color: unknown) => typeof color !== "string" || !/^#[a-f0-9]{6}$/i.test(color),
      ))
  )
    throw Error("Invalid chart colors.");
  const layout = readLayout("layout" in data ? data.layout : undefined);
  if (kind === "chart") {
    const count = layout?.group === "count";
    if (
      !validColumn(label) ||
      (!count && !validColumn(primary)) ||
      (comparison !== undefined && (count || !validColumn(comparison) || singleSeries(chart)))
    )
      throw Error("Invalid chart columns.");
    const sheet = readSheet(current.text);
    const labelIndex = columnIndex(sheet.headers, label);
    const mapped = {
      label: labelIndex,
      primary: count ? (labelIndex === 0 ? 1 : 0) : columnIndex(sheet.headers, primary as string),
      comparison: comparison === undefined ? -1 : columnIndex(sheet.headers, comparison),
    };
    chartSpec(chart, sheet, mapped, title, accent, layout);
    return {
      draft: {
        ...current,
        chart,
        table: false,
        title,
        accent,
        additionalColors,
        layout,
        fields: mapped,
      },
      template: true,
    };
  }
  if (
    kind !== "draft" ||
    typeof text !== "string" ||
    text.length > maxSheetSize ||
    typeof table !== "boolean" ||
    !validTitle(tableTitle) ||
    !validFields(fields) ||
    typeof pageSize !== "number" ||
    (included !== undefined && !validHeaders(included, true))
  )
    throw Error(invalid);
  // Preserve unfinished data and invalid column combinations so the editor can repair them.
  const draft: StudioDraft = {
    layout,
    text,
    chart,
    table,
    title,
    tableTitle,
    accent,
    additionalColors,
    fields: { label: fields.label, primary: fields.primary, comparison: fields.comparison },
    pageSize,
    included,
  };
  return { draft, template: false };
}

function columnIndex(headers: string[], name: string) {
  const i = headers.findIndex((h) => h.trim().toLowerCase() === name.trim().toLowerCase());
  if (i === -1)
    throw Error("This sheet has no “" + name + "” column. Open a matching spreadsheet first.");
  return i;
}
