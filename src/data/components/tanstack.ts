import type { UIEntry } from "../types";

const examples: [slug: string, name: string, description: string, tags: string[], guide: string][] =
  [
    [
      "data-table",
      "Data Table",
      "Search every column, sort by a heading and page through a list of projects. Works with text and numeric columns.",
      ["search", "spreadsheet", "sorting", "pagination", "filter"],
      "sorting",
    ],
    [
      "invoice-selection",
      "Invoice Selection",
      "Choose one or more invoices and see the total due. The header checkbox reflects partial and complete selections.",
      ["checkbox", "bulk", "payment", "row-selection"],
      "row-selection",
    ],
    [
      "inventory-filters",
      "Inventory Filters",
      "Narrow a stock list by category and remaining quantity. Clear both filters to recover from empty results.",
      ["stock", "filter", "range", "catalog"],
      "column-filtering",
    ],
    [
      "column-chooser",
      "Column Chooser",
      "Toggle contact fields in a directory while keeping the name column visible. Restore all fields in one click.",
      ["directory", "visibility", "columns", "settings"],
      "column-visibility",
    ],
    [
      "expandable-orders",
      "Expandable Orders",
      "Open order details inside a table to check shipment contents and delivery estimates without leaving the list.",
      ["disclosure", "orders", "shipping", "expanding"],
      "expanding",
    ],
  ];

export const tanstack: UIEntry[] = examples.map(([slug, name, description, tags, guide]) => ({
  id: "tanstack-" + slug,
  previewKey: "tanstack-" + slug,
  name,
  description,
  source: "tanstack",
  sourceCategory: "Tables",
  category: "data-display",
  tags: ["tanstack", "table", "data-grid", "project-zip", ...tags],
  sourceUrl: "https://tanstack.com/table/v8/docs/guide/" + guide,
  license: "mit",
  previewMode: "live",
  install: "npm install @tanstack/react-table",
}));
