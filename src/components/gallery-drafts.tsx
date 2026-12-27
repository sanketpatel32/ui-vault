import { useState } from "react";
import { Download, FolderOpen } from "lucide-react";
import { galleryDraft, openGallery } from "@/lib/gallery-draft";
import type { GallerySpec } from "@/lib/gallery";
import { downloadText } from "@/lib/download";
import { Button } from "./ui/button";
import { Modal } from "./modal";

export function GalleryDrafts({
  spec,
  samples,
  onRestore,
  onClose,
}: {
  spec: GallerySpec;
  samples: GallerySpec["slides"];
  onRestore: (next: GallerySpec) => void;
  onClose: () => void;
}) {
  const [pending, setPending] = useState<GallerySpec>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function save() {
    setError("");
    try {
      downloadText(galleryDraft(spec), "gallery-draft.json", "application/json");
    } catch (err) {
      setError((err as Error).message);
    }
  }
  async function load(file: File) {
    setError("");
    setPending(undefined);
    setBusy(true);
    try {
      setPending(await openGallery(file, samples));
    } catch (err) {
      setError(
        err instanceof SyntaxError
          ? "This file is damaged or isn’t a Gallery Studio export."
          : (err as Error).message,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Gallery drafts" onClose={onClose} className="w-[min(92vw,29rem)]">
      <div className="space-y-3">
        <p className="text-muted-fg leading-relaxed">
          Save your edits even if alt text is unfinished. The JSON file includes your images, so
          keep it private.
        </p>
        <Button
          variant="outline"
          size="md"
          type="button"
          onClick={save}
          disabled={!spec.slides.length || busy}
        >
          <Download />
          Save draft
        </Button>
      </div>
      <hr className="my-5" />
      <div className="space-y-3">
        <p className="leading-relaxed text-muted-fg">
          Open a draft or the original MyGallery.tsx from Gallery Studio (up to 64 MB). Only gallery
          settings and embedded images are read.
        </p>
        <label className="vault-control relative overflow-hidden focus-within:ring-2 focus-within:ring-ring">
          <FolderOpen size={15} />
          {busy ? "Checking images…" : "Open gallery file"}
          <input
            type="file"
            accept=".json,.tsx"
            disabled={busy}
            className="absolute inset-0 w-full cursor-pointer opacity-0"
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              if (file) void load(file);
            }}
          />
        </label>
        {error && (
          <p className="text-warning-text text-sm" role="alert">
            {error}
          </p>
        )}
        {pending && (
          <div className="space-y-3 rounded-xl border border-border bg-bg p-4">
            <div className="flex gap-3 items-center" role="status">
              <img
                className="size-16 shrink-0 rounded-lg object-cover"
                alt=""
                src={pending.slides[0].src}
              />
              <div className="min-w-0">
                <p className="font-semibold [overflow-wrap:anywhere]">
                  {pending.title.trim() || "Untitled gallery"}
                </p>
                <p className="mt-1 text-xs text-muted-fg">
                  {pending.slides.length} {pending.slides.length === 1 ? "image" : "images"} ·{" "}
                  {pending.shape} · {pending.fit === "cover" ? "fill frame" : "fit inside"}
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-fg">
              Opening this file replaces the current gallery. Save your edits first if you want to
              keep them.
            </p>
            <div className="flex gap-2 flex-wrap">
              <Button size="md" type="button" onClick={() => onRestore(pending)}>
                Replace gallery
              </Button>
              <Button variant="outline" size="md" type="button" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
