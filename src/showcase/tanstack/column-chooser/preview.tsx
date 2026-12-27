// UI Vault example · TanStack Table 8.21.3 (MIT) · 2026-12-28
// https://tanstack.com/table/v8/docs/guide/column-visibility
"use client";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";

const team = [
  { name: "Kai Tan", role: "Design", office: "Lisbon", hours: 32 },
  { name: "Iris Lee", role: "Engineering", office: "Seoul", hours: 40 },
  { name: "Mia Patel", role: "Support", office: "Pune", hours: 28 },
  { name: "Jude Park", role: "Marketing", office: "Toronto", hours: 36 },
];

export default function Preview() {
  const table = useReactTable({
    data: team,
    columns: [
      { accessorKey: "name", header: "Name", enableHiding: false },
      { accessorKey: "role", header: "Team" },
      { accessorKey: "office", header: "Office" },
      { accessorKey: "hours", header: "Hours" },
    ],
    initialState: { columnVisibility: { hours: false } },
    getCoreRowModel: getCoreRowModel(),
  });
  return (
    <div className="w-full min-w-0 max-w-lg rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">Team directory</h2>
        <button
          type="button"
          className="cursor-pointer rounded-md border border-zinc-300 px-3 py-1.5 text-xs dark:border-zinc-600 disabled:opacity-50"
          disabled={table.getIsAllColumnsVisible()}
          onClick={() => table.toggleAllColumnsVisible(true)}
        >
          Show all
        </button>
      </div>
      <fieldset className="my-3 flex flex-wrap gap-x-4 rounded-lg bg-zinc-100 px-3 dark:bg-zinc-800">
        <legend className="sr-only">Visible columns</legend>
        {table
          .getAllLeafColumns()
          .filter((col) => col.getCanHide())
          .map((col) => (
            <label
              key={col.id}
              className="flex min-h-10 cursor-pointer items-center gap-2 text-[13px]"
            >
              <input
                className="size-4 accent-teal-600"
                type="checkbox"
                checked={col.getIsVisible()}
                onChange={col.getToggleVisibilityHandler()}
              />
              {String(col.columnDef.header)}
            </label>
          ))}
      </fieldset>
      <div role="region" tabIndex={0} aria-label="Team directory" className="overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">Team contacts and weekly hours</caption>
          <thead>
            <tr className="border-b border-zinc-200 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
              {table.getVisibleLeafColumns().map((col) => (
                <th scope="col" key={col.id} className="pb-2 pr-4">
                  {String(col.columnDef.header)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) =>
                  cell.column.id === "name" ? (
                    <th
                      scope="row"
                      className="whitespace-nowrap py-2 pr-4 font-medium"
                      key={cell.id}
                    >
                      {cell.getValue<string>()}
                    </th>
                  ) : (
                    <td key={cell.id} className="py-2 pr-4">
                      {cell.getValue<string | number>()}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
