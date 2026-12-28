// UI Vault example · @dnd-kit/core 6.3.1 and @dnd-kit/sortable 10.0.0 (MIT) · 2026-12-28
// https://dndkit.com/legacy/presets/sortable/overview/
"use client";
import { useRef, useState } from "react";
import { ReorderList } from "../reorder-list";

const initial = ["Review wireframes", "Test mobile layout", "Send release notes"].map((label) => ({
  id: label,
  label,
  done: false,
}));

export default function TaskPriority() {
  const [tasks, setTasks] = useState(initial);
  const next = useRef(1);
  const [title, setTitle] = useState("");
  return (
    <section className="w-full min-w-0 max-w-md space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Today’s priorities</h2>
        <span role="status" className="text-xs text-zinc-600 dark:text-zinc-300">
          {tasks.filter((t) => t.done).length} of {tasks.length} done
        </span>
      </div>
      {tasks.length === 0 && (
        <p className="text-zinc-600 dark:text-zinc-300">
          All done. Add a task to start a new list.
        </p>
      )}
      {tasks.length > 0 && (
        <ReorderList items={tasks} onOrder={setTasks}>
          {(task, index) => (
            <label className="flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={task.done}
                className="size-4 shrink-0 accent-teal-600"
                onChange={() =>
                  setTasks(
                    tasks.map((item) =>
                      item.id === task.id ? { ...task, done: !task.done } : item,
                    ),
                  )
                }
              />
              <span className={task.done ? "text-zinc-500 line-through dark:text-zinc-400" : ""}>
                <span className="sr-only">Priority {index + 1}. </span>
                {task.label}
              </span>
            </label>
          )}
        </ReorderList>
      )}
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const label = title.trim();
          if (!label) return;
          setTasks([...tasks, { id: "task-" + next.current++, label, done: false }]);
          setTitle("");
        }}
      >
        <input
          type="text"
          aria-label="New task"
          placeholder="Add a priority"
          maxLength={72}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-11 min-w-0 flex-1 basis-28 rounded-lg border border-zinc-300 bg-white px-2.5 text-base sm:text-sm dark:border-zinc-600 dark:bg-zinc-900"
        />
        <button
          type="submit"
          className="min-h-11 cursor-pointer rounded-lg bg-teal-700 px-4 py-2 font-medium text-white disabled:cursor-default disabled:opacity-50 dark:bg-teal-300 dark:text-teal-950"
          disabled={!title.trim()}
        >
          Add
        </button>
        {tasks.some((t) => t.done) && (
          <button
            type="button"
            className="min-h-11 cursor-pointer rounded-lg px-2 text-xs font-semibold text-teal-800 dark:text-teal-300"
            onClick={() => setTasks(tasks.filter((t) => !t.done))}
          >
            Clear done
          </button>
        )}
      </form>
    </section>
  );
}
