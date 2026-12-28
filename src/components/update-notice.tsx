import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { newerRelease, reloadLatest, version } from "@/lib/release";
import { Modal } from "./modal";
import { Button } from "./ui/button";

export function UpdateNotice() {
  const [available, setAvailable] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!import.meta.env.PROD) return;
    const controller = new AbortController();
    let checked = 0;
    async function check() {
      if (document.hidden || Date.now() - checked < 60000) return;
      checked = Date.now();
      try {
        const response = await fetch(import.meta.env.BASE_URL + "version.txt", {
          cache: "no-store",
          referrerPolicy: "no-referrer",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const next = newerRelease(await response.text());
        if (next) setAvailable(next);
      } catch {
        // Offline and older hosts can still use the current catalog.
      }
    }
    void check();
    document.addEventListener("visibilitychange", check);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  if (!available) return null;
  return (
    <>
      <button
        type="button"
        className="vault-control max-sm:size-9 max-sm:p-0 text-accent-text"
        title={"Update to UI Vault " + available}
        aria-label={"Update available. Review UI Vault " + available}
        onClick={() => setOpen(true)}
      >
        <RefreshCw size={15} />
        <span className="hidden sm:block">Update</span>
      </button>
      {open && (
        <Modal title="Update UI Vault" onClose={() => setOpen(false)}>
          <p className="leading-relaxed">
            Version {available} is available. This tab is using {version}.
          </p>
          <p className="mt-2 leading-relaxed text-muted-fg">
            Save any unfinished edits before reloading. Your current page, filters and saved items
            will stay in place.
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              data-initial-focus
              variant="outline"
              onClick={(event) => event.currentTarget.closest("dialog")?.close()}
            >
              Keep working
            </Button>
            <Button type="button" onClick={reloadLatest}>
              Reload and update
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
