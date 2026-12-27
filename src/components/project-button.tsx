import { useState } from "react";
import { FileArchive, FolderCode } from "lucide-react";
import { Link } from "react-router-dom";
import { projectPath } from "@/lib/project";
import { Button } from "./ui/button";
import type { EntrySummary } from "@/data";
import type { Timing } from "@/lib/loading-lab";
import type { ChartSpec, TableSpec } from "@/lib/chart-studio";
import { downloadBlob } from "@/lib/download";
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
  const [status, setStatus] = useState<"ready" | "busy" | "error">("ready");
  const theme = useTheme();
  if (!items.every((item) => item.tags.includes("project-zip"))) return null;
  async function download() {
    setStatus("busy");
    try {
      const { projectArchive } = await import("@/lib/project-archive");
      const blob = await projectArchive(
        items.map((item) => item.id),
        theme,
        settings,
      );
      downloadBlob(
        blob,
        items.length === 1 ? items[0].id + "-project.zip" : "ui-vault-project.zip",
      );
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }
  return (
    <>
      <Button
        type="button"
        variant={primary ? "default" : "outline"}
        className={primary ? "w-full" : undefined}
        disabled={status === "busy" || !items.length}
        onClick={() => void download()}
        title="React, TypeScript, Vite and Tailwind CSS with a setup guide"
      >
        <FileArchive size={15} />
        {status === "busy" ? "Preparing ZIP…" : "Download project ZIP"}
      </Button>
      {status === "error" && (
        <p role="alert" className="text-xs text-warning-text">
          Couldn’t prepare all files. Check your connection and retry.
        </p>
      )}
    </>
  );
}
