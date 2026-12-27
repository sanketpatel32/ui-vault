// UI Vault example · TanStack Table 8.21.3 (MIT) · 2026-12-28
// https://tanstack.com/table/v8/docs/guide/column-filtering
"use client";
import { getCoreRowModel, getFilteredRowModel, useReactTable } from "@tanstack/react-table";

const stock = [
  { item: "Travel mug", category: "Kitchen", units: 3 },
  { item: "Notebook", category: "Office", units: 8 },
  { item: "Coasters", category: "Kitchen", units: 18 },
  { item: "Desk tray", category: "Office", units: 15 },
  { item: "Linen bag", category: "Travel", units: 12 },
  { item: "Key ring", category: "Travel", units: 9 },
];

export default function Preview() {
  const table = useReactTable({
    data: stock,
    columns: [
      { accessorKey: "item" },
      { accessorKey: "category", filterFn: "equalsString" },
      { accessorKey: "units", filterFn: "inNumberRange" },
    ],
    initialState: { columnFilters: [{ id: "units", value: [0, 12] }] },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });
  const category = table.getColumn("category")!;
  const units = table.getColumn("units")!;
  const limit = (units.getFilterValue() as number[] | undefined)?.[1] ?? 20;
  const rows = table.getRowModel().rows;
  return (
    <div className="w-full min-w-0 max-w-lg rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">Stock check</h2>
        <button
          type="button"
          className="cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 text-xs dark:border-zinc-600 disabled:opacity-50"
          onClick={() => table.resetColumnFilters(true)}
        >
          Clear filters
        </button>
      </div>
      <div className="my-3 flex flex-wrap items-center gap-4">
        <select
          aria-label="Category"
          value={String(category.getFilterValue() ?? "")}
          onChange={(e) => category.setFilterValue(e.target.value || undefined)}
          className="min-h-9 max-w-full rounded-lg border border-zinc-300 bg-white px-2 dark:border-zinc-600 dark:bg-zinc-900"
        >
          <option value="">All categories</option>
          {[...new Set(stock.map((row) => row.category))].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <label className="flex min-w-0 flex-1 basis-36 flex-col text-xs">
          Up to {limit} units
          <input
            type="range"
            className="h-6 min-w-0 cursor-pointer accent-teal-600"
            min={0}
            max={20}
            value={limit}
            onChange={(e) => units.setFilterValue([0, e.target.valueAsNumber])}
          />
        </label>
      </div>
      <div role="region" tabIndex={0} aria-label="Inventory" className="overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">Matching stock</caption>
          <thead>
            <tr className="border-b border-zinc-200 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
              <th scope="col" className="pb-2 pr-3">
                Product
              </th>
              <th scope="col" className="pb-2 pr-3">
                Category
              </th>
              <th scope="col" className="pb-2 text-right">
                Units
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row" className="whitespace-nowrap py-2 pr-4 font-medium">
                  {row.original.item}
                </th>
                <td className="pr-3">{row.original.category}</td>
                <td className="text-right font-medium tabular-nums">
                  <span className="inline-block min-w-8 rounded bg-teal-50 px-1.5 text-center text-teal-700 dark:text-teal-300 dark:bg-teal-400/10">
                    {row.original.units}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="status" className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
        {rows.length
          ? rows.length + " of " + stock.length + " products"
          : "No matches. Raise the limit or clear filters."}
      </p>
    </div>
  );
}
