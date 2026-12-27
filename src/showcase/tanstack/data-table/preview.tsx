// UI Vault example · TanStack Table 8.21.3 (MIT) · 2026-12-28
// https://tanstack.com/table/v8/docs/guide/sorting
"use client";
import { useMemo } from "react";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

type TableProps = { title: string; headers: string[]; rows: string[][]; pageSize: number };
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export function DataTable({ title, headers, rows, pageSize }: TableProps) {
  const columns = useMemo(
    () =>
      headers.map((header, i) => {
        const numeric = rows.every(
          (row) => /^-?\d+(?:\.\d+)?$/.test(row[i]) && Number.isFinite(Number(row[i])),
        );
        return {
          id: "column-" + i,
          header,
          accessorFn: (row: string[]) => row[i],
          sortingFn: (a: { original: string[] }, b: { original: string[] }) =>
            numeric
              ? Number(a.original[i]) - Number(b.original[i])
              : collator.compare(a.original[i], b.original[i]),
        };
      }),
    [headers, rows],
  );
  const table = useReactTable({
    data: rows,
    columns,
    initialState: { pagination: { pageIndex: 0, pageSize } },
    sortDescFirst: false,
    enableSortingRemoval: false,
    enableMultiSort: false,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  const { globalFilter, sorting, pagination } = table.getState();
  const count = table.getFilteredRowModel().rows.length;
  const order = sorting[0];

  return (
    <div className="@container min-w-0 w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex flex-wrap items-center justify-between gap-2 p-3">
        <h2 className="flex-1 basis-28 min-w-0 font-semibold tracking-tight [overflow-wrap:anywhere]">
          {title}
        </h2>
        <input
          type="search"
          aria-label={"Search " + title}
          value={globalFilter ?? ""}
          onChange={(e) => table.setGlobalFilter(e.target.value)}
          placeholder="Search rows…"
          className="h-9 min-w-0 max-w-full w-44 rounded-lg border border-zinc-300 bg-transparent px-3 text-sm dark:border-zinc-600"
        />
      </div>
      <div role="region" aria-label={title} tabIndex={0} className="max-h-96 overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-left text-[13px]">
          <caption className="sr-only">{title}</caption>
          <thead className="sticky top-0 z-10">
            <tr>
              {table.getVisibleLeafColumns().map((column, i) => {
                const sort = column.getIsSorted();
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={!sort ? undefined : sort === "asc" ? "ascending" : "descending"}
                    className={
                      "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 font-medium " +
                      (i === 0 ? "sticky left-0 z-10" : "")
                    }
                  >
                    <button
                      type="button"
                      aria-description="Sortable"
                      onClick={column.getToggleSortingHandler()}
                      className="flex w-full items-center gap-1 px-2 @min-[22rem]:gap-2 @min-[22rem]:px-3 py-2 min-h-9 cursor-pointer text-left focus-visible:-outline-offset-2"
                    >
                      <span className="w-max max-w-40 shrink-0 [overflow-wrap:anywhere]">
                        {headers[i]}
                      </span>
                      <span aria-hidden="true">
                        {sort === "asc" ? "↑" : sort === "desc" ? "↓" : "↕"}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell, i) => {
                  const Cell = i === 0 ? "th" : "td";
                  return (
                    <Cell
                      key={cell.id}
                      scope={i === 0 ? "row" : undefined}
                      className={
                        "border-b border-zinc-200 px-2 @min-[22rem]:px-3 py-2 tabular-nums dark:border-zinc-800 " +
                        (i === 0 ? "sticky left-0 bg-white font-medium dark:bg-zinc-900" : "")
                      }
                    >
                      <div className="max-w-40 w-max [overflow-wrap:anywhere]">
                        {cell.getValue<string>()}
                      </div>
                    </Cell>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!count && (
        <p className="px-3 py-5 text-center">
          No matches.{" "}
          <button
            type="button"
            className="cursor-pointer underline"
            onClick={() => table.resetGlobalFilter()}
          >
            Clear search
          </button>
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
        <p role="status">
          {count ? pagination.pageIndex * pageSize + 1 : 0}–
          {Math.min((pagination.pageIndex + 1) * pageSize, count)} of {count}
          {order && (
            <span className="sr-only">
              {" "}
              Sorted by {table.getColumn(order.id)?.columnDef.header as string},{" "}
              {order.desc ? "descending" : "ascending"}
            </span>
          )}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className="cursor-pointer rounded-lg border border-zinc-300 px-3 py-2 disabled:cursor-default disabled:opacity-50 dark:border-zinc-600"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Previous
          </button>
          <button
            type="button"
            className="cursor-pointer rounded-lg border border-zinc-300 px-3 py-2 disabled:cursor-default disabled:opacity-50 dark:border-zinc-600"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

const sample: TableProps = {
  title: "Project activity",
  headers: ["Project", "Owner", "Tasks", "Open"],
  pageSize: 4,
  rows: [
    ["Horizon", "Sam", "34", "6"],
    ["Waypoint", "Mira", "8", "2"],
    ["Atlas", "Jules", "51", "11"],
    ["Ember", "Toby", "21", "0"],
    ["Someday", "Ana", "18", "3"],
    ["Tempo", "Mira", "24", "7"],
    ["North", "Sam", "17", "5"],
  ],
};
export default function Preview() {
  return <DataTable {...sample} />;
}
