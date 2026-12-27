// UI Vault example · TanStack Table 8.21.3 (MIT) · 2026-12-28
// https://tanstack.com/table/v8/docs/guide/expanding
"use client";
import { Fragment } from "react";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";

const orders = [
  {
    id: "7412",
    status: "In transit",
    items: ["Cable kit", "Laptop stand"],
    delivery: "Thursday, 10 am to noon",
    total: 89,
  },
  { id: "7413", status: "Packing", items: ["Desk lamp"], delivery: "Friday, 2 to 5 pm", total: 69 },
  {
    id: "7414",
    status: "Processing",
    items: ["Keycaps", "Keyboard", "Wrist rest"],
    delivery: "Monday, 9 am to noon",
    total: 175,
  },
];
export default function Preview() {
  const table = useReactTable({
    data: orders,
    columns: [{ accessorKey: "id" }, { accessorKey: "status" }, { accessorKey: "total" }],
    getRowId: (row) => row.id,
    getRowCanExpand: () => true,
    initialState: { expanded: { "7412": true } },
    getCoreRowModel: getCoreRowModel(),
  });
  return (
    <div className="w-full min-w-0 max-w-lg rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Recent orders</h2>
        <button
          type="button"
          className="cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 text-xs dark:border-zinc-600 disabled:opacity-50"
          onClick={() => table.toggleAllRowsExpanded(!table.getIsAllRowsExpanded())}
        >
          {table.getIsAllRowsExpanded() ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div role="region" tabIndex={0} aria-label="Recent orders" className="overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">Orders and delivery details</caption>
          <thead>
            <tr className="border-b border-zinc-200 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
              <th scope="col" className="pb-2">
                Order
              </th>
              <th scope="col" className="pb-2">
                Status
              </th>
              <th scope="col" className="pb-2 text-right">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {table.getRowModel().rows.map((row) => (
              <Fragment key={row.id}>
                <tr>
                  <th scope="row" className="whitespace-nowrap pr-3 font-medium">
                    <button
                      type="button"
                      className="min-h-10 cursor-pointer text-teal-700 dark:text-teal-300 focus-visible:-outline-offset-2"
                      aria-label={"Order " + row.id}
                      aria-expanded={row.getIsExpanded()}
                      onClick={row.getToggleExpandedHandler()}
                    >
                      <span aria-hidden="true" className="mr-2 inline-block w-4">
                        {row.getIsExpanded() ? "−" : "+"}
                      </span>
                      #{row.id}
                    </button>
                  </th>
                  <td className="whitespace-nowrap pr-3">{row.original.status}</td>
                  <td className="text-right tabular-nums">${row.original.total}</td>
                </tr>
                {row.getIsExpanded() && (
                  <tr>
                    <td colSpan={3} className="bg-zinc-100 px-3 py-3 text-[13px] dark:bg-zinc-800">
                      <p className="font-medium">{row.original.items.join(" · ")}</p>
                      <p className="mt-1 text-zinc-600 dark:text-zinc-300">
                        Expected {row.original.delivery}
                      </p>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
