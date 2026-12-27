import { useEffect, useRef, useState } from "react";
import { FileArchive } from "lucide-react";
import type { EntrySummary } from "@/data";
import { downloadBlob } from "@/lib/download";
import { iconUrl } from "@/lib/icon-svg";
import { Modal } from "./modal";
import { Button } from "./ui/button";
import { Select } from "./ui/input";

function PackEditor({ slugs, onClose }: { slugs: string[]; onClose: () => void }) {
  const [size, setSize] = useState(24);
  const [color, setColor] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "ready" | "error">("idle");
  const pending = useRef<AbortController>(undefined);
  useEffect(() => () => pending.current?.abort(), []);
  async function download() {
    const controller = new AbortController();
    pending.current = controller;
    setStatus("saving");
    try {
      const { createIconPack } = await import("@/lib/icon-pack");
      const bytes = await createIconPack(slugs, { size, color }, controller.signal);
      if (controller.signal.aborted) return;
      downloadBlob(
        new Blob([new Uint8Array(bytes)], { type: "application/zip" }),
        "ui-vault-icons.zip",
      );
      setStatus("ready");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    }
  }
  return (
    <Modal title="Export SVG icons" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-muted-fg leading-relaxed">
          Download {slugs.length} static {slugs.length === 1 ? "icon" : "icons"} as individual SVGs
          and a single sprite. Includes usage examples and the Its Hover license.
        </p>
        <div
          aria-hidden="true"
          className="flex items-center justify-center gap-4 rounded-xl border border-border bg-bg p-4 min-h-24 flex-wrap"
        >
          {slugs.slice(0, 4).map((slug) => (
            <span
              key={slug}
              className="block"
              style={{
                width: size,
                height: size,
                backgroundColor: color || "currentColor",
                mask:
                  'url("' +
                  iconUrl(slug, import.meta.env.BASE_URL) +
                  '") center / contain no-repeat',
              }}
            />
          ))}
          {slugs.length > 4 && <span className="text-xs text-muted-fg">+{slugs.length - 4}</span>}
        </div>
        <fieldset
          disabled={status === "saving"}
          className="flex flex-wrap items-end gap-4"
          onChange={() => setStatus("idle")}
        >
          <label className="grid flex-1 gap-2 font-medium">
            Size
            <Select
              aria-label="Export size"
              className="min-w-24 bg-bg"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            >
              {[16, 20, 24, 32, 40, 48, 64, 96].map((n) => (
                <option key={n} value={n}>
                  {n} px
                </option>
              ))}
            </Select>
          </label>
          <div className="grid flex-1 gap-2">
            <span className="font-medium">Color</span>
            <div className="flex items-center gap-2">
              <label className="vault-control gap-2 bg-bg">
                <input
                  type="color"
                  aria-label="Export color"
                  value={color || "#64748b"}
                  className="size-6 rounded bg-transparent cursor-pointer"
                  onChange={(e) => setColor(e.target.value)}
                />
                {color || "Inherit"}
              </label>
              {color && (
                <button
                  className="cursor-pointer text-xs font-medium text-accent-text"
                  type="button"
                  onClick={() => {
                    setColor("");
                    setStatus("idle");
                  }}
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </fieldset>
        <Button
          className="w-full"
          size="md"
          disabled={status === "saving"}
          onClick={() => void download()}
        >
          <FileArchive />
          {status === "saving" ? "Preparing icons…" : "Download ZIP"}
        </Button>
        {status === "error" && (
          <p role="alert" className="text-warning-text">
            Couldn’t load every file. Check your connection and retry.
          </p>
        )}
        {status === "ready" && (
          <p role="status" className="text-accent-text">
            Your icon download has started.
          </p>
        )}
      </div>
    </Modal>
  );
}

export function IconPackButton({ items }: { items: EntrySummary[] }) {
  const [open, setOpen] = useState(false);
  const icons = items.filter((e) => e.source === "itshover" && e.previewKey);
  if (!icons.length) return null;
  return (
    <>
      <button
        type="button"
        className="vault-control"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <FileArchive size={16} />
        Export icons ({icons.length})
      </button>
      {open && (
        <PackEditor
          slugs={icons.map((e) => e.id.slice("itshover-".length))}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
