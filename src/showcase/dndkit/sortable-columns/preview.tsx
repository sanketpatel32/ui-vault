// UI Vault example · @dnd-kit/core 6.3.1 and @dnd-kit/sortable 10.0.0 (MIT) · 2026-12-28
// https://dndkit.com/legacy/presets/sortable/overview/
"use client";
import { useState } from "react";
import { ReorderList } from "../reorder-list";

const initial = [
  { id: "project", label: "Project", values: ["Atlas", "Relay"], shown: true },
  { id: "owner", label: "Owner", values: ["Mika", "Jules"], shown: true },
  { id: "stage", label: "Stage", values: ["Design", "Review"], shown: true },
  { id: "due", label: "Due", values: ["May 8", "May 16"], shown: false },
];

export default function ColumnOrder() {
  const [columns, setColumns] = useState(initial);
  const visible = columns.filter((column) => column.shown);
  return (
    <section className="w-full min-w-0 max-w-md space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Table columns</h2>
        <button
          type="button"
          className="min-h-11 cursor-pointer rounded-lg px-2 text-xs font-semibold text-teal-800 dark:text-teal-300"
          onClick={() => setColumns(initial)}
        >
          Reset
        </button>
      </div>
      <div
        className="overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
        role="region"
        aria-label="Project table preview"
        tabIndex={0}
      >
        <table className="w-full text-left text-[.8125rem] whitespace-nowrap">
          <thead className="bg-teal-50 text-teal-900 dark:bg-teal-950 dark:text-teal-200">
            <tr>
              {visible.map((column) => (
                <th className="px-3 py-2" scope="col" key={column.id}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[0, 1].map((row) => (
              <tr key={row}>
                {visible.map((column) => (
                  <td key={column.id} className="px-3 py-2">
                    {column.values[row]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ReorderList items={columns} onOrder={setColumns}>
        {(column) => (
          <label className="flex min-h-11 cursor-pointer items-center gap-2 has-disabled:cursor-default">
            <input
              type="checkbox"
              className="size-4 shrink-0 accent-teal-600"
              checked={column.shown}
              disabled={column.shown && visible.length === 1}
              onChange={() =>
                setColumns(columns.map((c) => (c.id === column.id ? { ...c, shown: !c.shown } : c)))
              }
            />
            {column.label}
          </label>
        )}
      </ReorderList>
      {visible.length === 1 && (
        <p role="status" className="text-xs">
          Keep at least one column visible.
        </p>
      )}
    </section>
  );
}
