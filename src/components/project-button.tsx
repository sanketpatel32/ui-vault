import type { PackageCheck } from "@/lib/package-check";
import type { SplitLayout } from "./split-view";
import { lazy, Suspense, useState } from "react";
import { ProjectDownload } from "./project-download";
import { projectDraft, setDraftExample, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { FolderCode, Check, Plus, Columns2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useCompactLink } from "@/lib/packed-picks";
import { projectPath } from "@/lib/project";
import type { EntrySummary } from "@/data";
import type { Timing } from "@/lib/loading-lab";
import type { ChartSpec, TableSpec } from "@/lib/chart-studio";
import { useTheme } from "@/lib/theme";

export interface BuilderSelection {
  picked: Set<string>;
  linked: boolean;
  toggle: (entry: EntrySummary) => void;
}

export function ProjectToggle({
  entry,
  builder,
}: {
  entry: EntrySummary;
  builder?: BuilderSelection;
}) {
  const draft = useStore(projectDraft);
  if (!entry.tags.includes("project-zip")) return null;
  const selected = builder ? builder.picked.has(entry.id) : draft.includes(entry.id);
  const target = builder?.linked ? "selection" : "project";
  const label = selected ? "Remove from " + target : "Add to " + target;
  return (
    <>
      <button
        type="button"
        aria-pressed={selected}
        title={label + " — " + entry.name + " (original settings)"}
        aria-label={(selected ? "In " + target + " — Remove " : label + " — ") + entry.name}
        className={cn("vault-control", selected && "bg-accent-soft text-accent-text")}
        onClick={() => (builder ? builder.toggle(entry) : setDraftExample(entry.id, !selected))}
      >
        {selected ? <Check size={16} /> : <Plus size={16} />}
        {selected ? "In " + target : label}
      </button>
      {!builder && selected && (
        <Link
          to="/builder"
          className="vault-control tabular-nums"
          title="Open project draft"
          aria-label={"Open project draft (" + draft.length + ")"}
        >
          <FolderCode size={16} />
          {draft.length}
        </Link>
      )}
      {!builder?.linked && projectDraft.isTemporary() && (
        <span role="status" className="basis-full text-xs text-warning-text">
          Storage unavailable. This draft lasts until reload.
        </span>
      )}
    </>
  );
}

export function ProjectLink({ items }: { items: EntrySummary[] }) {
  const ready = items.filter((item) => item.tags.includes("project-zip"));
  const link = useCompactLink(new URL(projectPath(ready), window.location.origin).href);
  if (!ready.length) return null;
  return (
    <Link
      className="vault-control"
      to={"/builder" + new URL(link).search}
      state={{ skipped: items.length - ready.length }}
    >
      <FolderCode size={15} /> Build project ({ready.length}
      {ready.length !== items.length ? " of " + items.length : ""})
    </Link>
  );
}

const ProjectWorkspace = lazy(() => import("./project-workspace"));

export function WorkspaceButton({
  check,
  items,
  initial,
  onDismiss,
}: {
  items: EntrySummary[];
  check?: PackageCheck;
  initial?: SplitLayout;
  onDismiss?: () => void;
}) {
  const [selection, setSelection] = useState<EntrySummary[]>();
  if (items.length < 2 || items.some((item) => !item.tags.includes("project-zip"))) return null;
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className="vault-control"
        onClick={() => setSelection(items)}
      >
        <Columns2 size={15} />
        Split workspace
      </button>
      {(selection || initial) && (
        <Suspense
          fallback={
            <span role="status" className="text-xs">
              Opening workspace…
            </span>
          }
        >
          <ProjectWorkspace
            check={check}
            items={selection ?? items}
            initial={initial}
            onClose={() => {
              setSelection(undefined);
              if (initial) onDismiss?.();
            }}
          />
        </Suspense>
      )}
    </>
  );
}

export function ProjectButton({
  items,
  settings,
  primary = false,
}: {
  items: EntrySummary[];
  settings?: ChartSpec | TableSpec | Timing;
  primary?: boolean;
}) {
  const theme = useTheme();
  if (!items.every((item) => item.tags.includes("project-zip"))) return null;
  return (
    <ProjectDownload
      ids={items.map((item) => item.id)}
      theme={theme}
      settings={settings}
      primary={primary}
    />
  );
}
