// UI Vault example · TanStack Table 8.21.3 (MIT) · 2026-12-28
// https://tanstack.com/table/v8/docs/guide/row-selection
"use client";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";

const invoices = [
  { id: "1083", client: "Wildflower", cents: 128000 },
  { id: "1084", client: "Foundry", cents: 39500 },
  { id: "1085", client: "Willow", cents: 31250 },
  { id: "1086", client: "Arches", cents: 64000 },
];
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function Preview() {
  const table = useReactTable({
    data: invoices,
    columns: [{ accessorKey: "client" }, { accessorKey: "cents" }],
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    initialState: { rowSelection: { "1084": true, "1085": true } },
  });
  const selected = table.getSelectedRowModel().rows;
  const total = selected.reduce((sum, row) => sum + row.original.cents, 0);
  return (
    <div className="w-full min-w-0 max-w-lg rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-semibold">Outstanding invoices</h2>
        <button
          type="button"
          className="cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 text-xs dark:border-zinc-600 disabled:opacity-50"
          disabled={!selected.length}
          onClick={() => table.resetRowSelection(true)}
        >
          Clear
        </button>
      </div>
      <div role="region" tabIndex={0} aria-label="Select invoices" className="overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">Outstanding invoices in US dollars</caption>
          <thead>
            <tr className="border-b border-zinc-200 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
              <th scope="col" className="pr-2">
                <label className="grid size-8 place-items-center">
                  <input
                    type="checkbox"
                    aria-label="Select all invoices"
                    className="size-4 accent-teal-600"
                    checked={table.getIsAllRowsSelected()}
                    ref={(el) => {
                      if (el) el.indeterminate = table.getIsSomeRowsSelected();
                    }}
                    onChange={table.getToggleAllRowsSelectedHandler()}
                  />
                </label>
              </th>
              <th scope="col" className="pr-3">
                Client
              </th>
              <th scope="col" className="pr-3">
                Invoice
              </th>
              <th scope="col" className="text-right">
                Due
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={row.getIsSelected() ? "bg-teal-50 dark:bg-teal-400/10" : ""}
              >
                <td>
                  <label className="grid size-8 place-items-center">
                    <input
                      type="checkbox"
                      className="size-4 accent-teal-600"
                      checked={row.getIsSelected()}
                      onChange={row.getToggleSelectedHandler()}
                      aria-label={"Select invoice " + row.id + " for " + row.original.client}
                    />
                  </label>
                </td>
                <th scope="row" className="whitespace-nowrap py-2 pr-4 font-medium">
                  {row.original.client}
                </th>
                <td className="pr-3 text-xs tabular-nums">#{row.id}</td>
                <td className="text-right tabular-nums">
                  {dollars.format(row.original.cents / 100)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div
        role="status"
        className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800"
      >
        <span>
          {selected.length} of {invoices.length} selected
        </span>
        <strong className="text-teal-700 dark:text-teal-300 tabular-nums">
          {dollars.format(total / 100)}
        </strong>
      </div>
    </div>
  );
}
