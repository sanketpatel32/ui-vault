import { ProjectDownload } from "./project-download";
import { FolderCode } from "lucide-react";
import { Link } from "react-router-dom";
import { projectPath } from "@/lib/project";
import type { EntrySummary } from "@/data";
import type { Timing } from "@/lib/loading-lab";
import type { ChartSpec, TableSpec } from "@/lib/chart-studio";
import { useTheme } from "@/lib/theme";

export function ProjectLink({ items }: { items: EntrySummary[] }) {
  const ready = items.filter((item) => item.tags.includes("project-zip"));
  if (!ready.length) return null;
  return (
    <Link
      className="vault-control"
      to={projectPath(ready)}
      state={{ skipped: items.length - ready.length }}
    >
      <FolderCode size={15} /> Build project ({ready.length}
      {ready.length !== items.length ? " of " + items.length : ""})
    </Link>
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
