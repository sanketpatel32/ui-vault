import { Download } from "lucide-react";
import { loadingExample, type IndicatorSettings } from "@/lib/loading-code";
import { downloadText } from "@/lib/download";
import { Button } from "./ui/button";
import { ProjectDownload } from "./project-download";

// Preview frames know their registry key. Load the full registry only on a ZIP request.
export function IndicatorDownloads({ settings }: { settings: IndicatorSettings }) {
  const id = new URLSearchParams(window.location.search).get("preview");
  if (!id) return null;
  const label = "Download customized TSX";
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button
        type="button"
        variant="outline"
        title={label}
        aria-label={label}
        onClick={() => downloadText(loadingExample(id, settings), id + ".tsx", "text/plain")}
      >
        <Download size={15} />
        TSX
      </Button>
      <ProjectDownload compact ids={[id]} settings={settings} />
    </div>
  );
}
