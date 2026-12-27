import { useState } from "react";
import { FileArchive } from "lucide-react";
import type { EntrySummary } from "@/data";
import type { ChartSpec } from "@/lib/chart-studio";
import { downloadBlob } from "@/lib/download";
import { useTheme } from "@/lib/theme";

export function ProjectButton({ items, chart }: { items: EntrySummary[]; chart?: ChartSpec }) {
  const [status, setStatus] = useState<"ready" | "busy" | "error">("ready");
  const theme = useTheme();
  if (!items.length || !items.every((item) => item.tags.includes("project-zip"))) return null;
  async function download() {
    setStatus("busy");
    try {
      const { projectArchive } = await import("@/lib/project-archive");
      const blob = await projectArchive(
        items.map((item) => item.id),
        theme,
        chart,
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
      <button
        type="button"
        className="vault-control"
        disabled={status === "busy"}
        onClick={() => void download()}
        title="React, TypeScript, Vite and Tailwind CSS with a setup guide"
      >
        <FileArchive size={15} />
        {status === "busy" ? "Preparing ZIP…" : "Download project ZIP"}
      </button>
      {status === "error" && (
        <p role="alert" className="text-xs text-warning-text">
          Couldn’t prepare all files. Check your connection and retry.
        </p>
      )}
    </>
  );
}
