import { lazy, Suspense } from "react";
import type { EntrySummary } from "@/data";
import { Modal } from "./modal";

export const CompareSaved = lazy(() =>
  import("./compare-saved").then((m) => ({ default: m.CompareSaved })),
);

export function ComparisonDialog({
  items,
  onClose,
}: {
  items: EntrySummary[];
  onClose: () => void;
}) {
  return (
    <Modal title="Compare components" onClose={onClose} className="w-[min(96vw,80rem)] p-4 sm:p-6">
      <Suspense fallback={<p role="status">Loading comparison…</p>}>
        <CompareSaved items={items} />
      </Suspense>
    </Modal>
  );
}
