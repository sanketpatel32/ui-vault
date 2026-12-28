import { useState } from "react";
import { FileArchive } from "lucide-react";
import { Button } from "./ui/button";
import type { PackageManager } from "@/lib/install";
import { downloadBlob } from "@/lib/download";
import type { projectArchive } from "@/lib/project-archive";

export function ProjectDownload({
  ids,
  settings,
  primary = false,
  compact = false,
  sourcesOnly,
  theme,
}: {
  ids: string[];
  settings?: Parameters<typeof projectArchive>[2];
  primary?: boolean;
  compact?: boolean;
  // Only the integration guide needs the host’s installer preference. Preview frames
  // should never subscribe to the host store or load the catalog to render a ZIP button.
  sourcesOnly?: { manager: PackageManager };
  theme?: "light" | "dark";
}) {
  const workspace = !!settings && "split" in settings;
  const [status, setStatus] = useState<"ready" | "busy" | "error">("ready");
  async function download() {
    setStatus("busy");
    try {
      const { componentArchive, projectArchive } = await import("@/lib/project-archive");
      const blob = sourcesOnly
        ? await componentArchive(ids, sourcesOnly.manager)
        : await projectArchive(
            ids,
            theme ?? (document.documentElement.classList.contains("dark") ? "dark" : "light"),
            settings,
          );
      downloadBlob(
        blob,
        sourcesOnly
          ? "ui-vault-components.zip"
          : workspace
            ? "ui-vault-workspace.zip"
            : ids.length === 1
              ? ids[0] + "-project.zip"
              : "ui-vault-project.zip",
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
        disabled={status === "busy" || !ids.length}
        onClick={() => void download()}
        title={
          sourcesOnly
            ? "Download the selected TSX files and integration guide"
            : compact
              ? "Download customized project ZIP"
              : "React, TypeScript, Vite and Tailwind CSS with a setup guide"
        }
        aria-label={compact ? "Download customized project ZIP" : undefined}
      >
        <FileArchive size={15} />
        {status === "busy"
          ? "Preparing ZIP…"
          : sourcesOnly
            ? "Components ZIP"
            : compact
              ? "ZIP"
              : workspace
                ? "Download ZIP"
                : "Download project ZIP"}
      </Button>
      {status === "error" && (
        <p role="alert" className="text-xs text-warning-text">
          Couldn’t prepare all files. Check your connection and retry.
        </p>
      )}
    </>
  );
}
