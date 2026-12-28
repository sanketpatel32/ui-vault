import { useState } from "react";
import { Bookmark, Pencil } from "lucide-react";
import { savePalette, savedPalettes, useStore } from "@/lib/store";
import { Modal } from "./modal";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export function SaveColors({ query, compact = false }: { query: string; compact?: boolean }) {
  const saved = useStore(savedPalettes).find((item) => item.query === query);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const kind = new URLSearchParams(query).has("gradient") ? "gradient" : "palette";
  const title = (saved ? "Rename " : "Save ") + kind;
  return (
    <>
      <button
        type="button"
        className={compact ? "vault-icon pointer-coarse:size-11" : "vault-control"}
        aria-haspopup="dialog"
        aria-label={compact ? title + " " + saved?.name : title}
        title={saved?.name}
        onClick={() => {
          setName(saved?.name ?? "");
          setError("");
          setOpen(true);
        }}
      >
        {compact ? (
          <Pencil size={15} />
        ) : (
          <>
            <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
            {title}
          </>
        )}
      </button>
      {open && (
        <Modal title={title} onClose={() => setOpen(false)}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              try {
                savePalette(query, name);
                e.currentTarget.closest("dialog")?.close();
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          >
            <label className="grid gap-1.5 font-medium">
              Name
              <Input
                data-initial-focus=""
                required
                maxLength={64}
                value={name}
                autoComplete="off"
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                onFocus={(e) => e.target.select()}
              />
            </label>
            <p className="leading-relaxed text-muted-fg">
              Find this {kind} in Saved colors on this browser. Only the colors and settings are
              saved.
            </p>
            {error && (
              <p role="alert" className="text-warning-text">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={(e) => e.currentTarget.closest("dialog")?.close()}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!name.trim() || name.trim() === saved?.name}>
                Save
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {savedPalettes.isTemporary() && !compact && (
        <p role="status" className="w-full text-xs text-warning-text">
          Browser storage unavailable. Download a backup from Saved colors before reloading.
        </p>
      )}
    </>
  );
}
