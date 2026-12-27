import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import type { UIEntry } from "@/data";
import { downloadText } from "@/lib/download";
import { commandGroups, type PackageManager } from "@/lib/install";
import { sourceById } from "@/lib/registry";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { CopyButton } from "./copy-button";

export function CommandPicker({
  rows,
  manager,
  skipped,
  setSkipped,
}: {
  rows: UIEntry[];
  manager: PackageManager;
  skipped: Set<string>;
  setSkipped: (ids: Set<string>) => void;
}) {
  const [query, setQuery] = useState("");
  const groups = useMemo(
    () =>
      [...commandGroups(rows, manager)].map(([command, group]) => ({
        command,
        group,
        title:
          [...new Set(group.map((entry) => sourceById.get(entry.source)!.name))].join(", ") +
          " · " +
          group.map((entry) => entry.name).join(", "),
      })),
    [rows, manager],
  );
  // Preserve exclusions when a manager change combines multiple equivalent commands.
  const included = (group: UIEntry[]) => group.every((item) => !skipped.has(item.id));
  const commands = groups.filter(({ group }) => included(group)).map(({ command }) => command);
  const text = commands.join("\n");
  const search = query.trim().toLowerCase();
  const visible = search
    ? groups.filter(({ title, command }) => (title + " " + command).toLowerCase().includes(search))
    : groups;
  function toggle(group: UIEntry[], checked: boolean) {
    const next = new Set(skipped);
    for (const item of group) {
      if (checked) next.delete(item.id);
      else next.add(item.id);
    }
    setSkipped(next);
  }

  return (
    <div className="space-y-3">
      <p className="leading-relaxed text-muted-fg">
        Skip installed packages. Each command appears once.
      </p>
      {(groups.length > 8 || query) && (
        <Input
          type="search"
          value={query}
          autoComplete="off"
          placeholder="Find a command…"
          aria-label="Find an install command"
          className="h-10 bg-bg text-base sm:text-sm"
          onChange={(e) => setQuery(e.target.value)}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[.8125rem]">
        <span role="status" className="font-medium tabular-nums">
          {commands.length} of {groups.length} selected
        </span>
        <button
          type="button"
          className="vault-control"
          onClick={() =>
            setSkipped(commands.length ? new Set(rows.map((item) => item.id)) : new Set())
          }
        >
          {commands.length ? "Clear all" : "Select all"}
        </button>
      </div>
      <div
        key={search}
        className="max-h-[clamp(8rem,calc(90dvh-29rem),24rem)] sm:max-h-[clamp(8rem,calc(90dvh-25rem),24rem)] overflow-y-auto overscroll-contain divide-y divide-border rounded-xl border border-border bg-bg"
      >
        {visible.map(({ title, command, group }) => (
          <label key={command} className="flex cursor-pointer items-start gap-3 p-3">
            <input
              type="checkbox"
              checked={included(group)}
              className="mt-0.5 size-4 shrink-0 cursor-pointer accent-accent-solid"
              onChange={(e) => toggle(group, e.target.checked)}
            />
            <span className="grid min-w-0 gap-1.5 [overflow-wrap:anywhere]">
              <span className="text-[.8125rem] font-medium">{title}</span>
              <code className="whitespace-pre-wrap text-xs leading-relaxed text-muted-fg">
                {command}
              </code>
            </span>
          </label>
        ))}
        {!visible.length && (
          <p className="p-4 text-sm text-muted-fg">
            No matching commands. Clear the search to see all commands.
          </p>
        )}
      </div>
      {search && visible.length < groups.length && (
        <p className="text-xs text-muted-fg">Checked commands outside this search are included.</p>
      )}
      {text ? (
        <div className="flex flex-wrap justify-end gap-2 pt-1 max-[380px]:[&_svg]:hidden max-[380px]:[&>button]:px-2 max-[380px]:[&>button]:text-xs">
          <CopyButton key={manager + commands.length} text={text} label="Copy selected" showLabel />
          <Button
            type="button"
            size="md"
            onClick={() => downloadText(text + "\n", "ui-vault-install.txt", "text/plain")}
          >
            <Download /> Download .txt
          </Button>
        </div>
      ) : (
        <p role="status" className="text-sm text-muted-fg">
          Select a command to copy or download.
        </p>
      )}
    </div>
  );
}
