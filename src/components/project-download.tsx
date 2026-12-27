import { useState } from "react";
import { FileArchive } from "lucide-react";
import { Button } from "./ui/button";
import { downloadBlob } from "@/lib/download";
import type { projectArchive } from "@/lib/project-archive";

export function ProjectDownload({
  ids,
  settings,
  primary = false,
  compact = false,
  theme,
}: {
  ids: string[];
  settings?: Parameters<typeof projectArchive>[2];
  primary?: boolean;
  compact?: boolean;
  theme?: "light" | "dark";
}) {
  const workspace = !!settings && "split" in settings;
  const [status, setStatus] = useState<"ready" | "busy" | "error">("ready");
  async function download() {
    setStatus("busy");
    try {
      const { projectArchive } = await import("@/lib/project-archive");
      const blob = await projectArchive(
        ids,
        theme ?? (document.documentElement.classList.contains("dark") ? "dark" : "light"),
        settings,
      );
      downloadBlob(
        blob,
        workspace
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
          compact
            ? "Download customized project ZIP"
            : "React, TypeScript, Vite and Tailwind CSS with a setup guide"
        }
        aria-label={compact ? "Download customized project ZIP" : undefined}
      >
        <FileArchive size={15} />
        {status === "busy"
          ? "Preparing ZIP…"
          : compact
            ? "ZIP"
            : workspace
              ? "Download workspace ZIP"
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
