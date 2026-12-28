import { useId, useRef, useLayoutEffect, type KeyboardEventHandler, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Modal({
  title,
  actions,
  onKeyDown,
  onCancel,
  children,
  onClose,
  className,
}: {
  title: string;
  actions?: ReactNode;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
  onCancel?: React.ReactEventHandler<HTMLDialogElement>;
  children: ReactNode;
  onClose: () => void;
  className?: string;
}) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  // Close before React removes the dialog so the browser can focus its trigger.
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    el.querySelector<HTMLElement>("[data-initial-focus]")?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onKeyDown={onKeyDown}
      onCancel={onCancel}
      onClose={(e) => {
        if (!e.currentTarget.open) onClose();
      }}
      {...{ closedby: "any" }}
      aria-labelledby={id}
      className={cn(
        "m-auto max-h-[90dvh] w-[min(92vw,28rem)] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-panel p-5 text-sm text-fg shadow-2xl backdrop:bg-black/60 sm:p-6",
        className,
      )}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2
          id={id}
          className="min-w-0 text-lg font-semibold tracking-tight [overflow-wrap:anywhere]"
        >
          {title}
        </h2>
        {actions}
        <button
          type="button"
          className="vault-icon -mr-1"
          aria-label="Close"
          onClick={() => ref.current?.close()}
        >
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
