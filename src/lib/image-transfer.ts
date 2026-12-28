import { useEffect, useEffectEvent } from "react";

// A drop on a specific picker wins. Otherwise the first two files form a
// fresh pair, and a single paste fills the missing side or replaces After.
export function comparisonSlot(target: string | undefined, hasBefore: boolean) {
  return target === "Before" || (!hasBefore && target !== "After") ? "before" : "after";
}

export function useImageTransfer(
  onFiles: (files: FileList, target?: string) => void,
  enabled = true,
) {
  const receive = useEffectEvent(onFiles);
  useEffect(() => {
    if (!enabled) return;
    function paste(event: ClipboardEvent) {
      const files = event.clipboardData?.files;
      if (!files?.length || event.defaultPrevented) return;
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.matches("textarea,input:not([type=file],[type=range])"))
      )
        return;
      event.preventDefault();
      receive(files);
    }
    function drag(event: DragEvent) {
      if (event.dataTransfer?.types.includes("Files")) event.preventDefault();
    }
    function drop(event: DragEvent) {
      const files = event.dataTransfer?.files;
      if (!files?.length || event.defaultPrevented) return;
      event.preventDefault();
      const input =
        event.target instanceof HTMLInputElement && event.target.type === "file"
          ? event.target
          : null;
      receive(files, input?.ariaLabel ?? undefined);
    }
    window.addEventListener("paste", paste);
    window.addEventListener("dragover", drag);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("paste", paste);
      window.removeEventListener("dragover", drag);
      window.removeEventListener("drop", drop);
    };
  }, [enabled]);
}
