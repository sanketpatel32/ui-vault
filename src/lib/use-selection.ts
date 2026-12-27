import { useState } from "react";
import type { EntrySummary } from "@/data";
// Keep an in-progress selection across searches, categories and detail pages in this tab.
export function useSelection() {
  const [items, setItems] = useState<EntrySummary[] | null>(null);
  return {
    items,
    start: () => setItems([]),
    stop: () => setItems(null),
    toggle: (item: EntrySummary) =>
      setItems((prev) => {
        if (!prev) return prev;
        return prev.some((v) => v.id === item.id)
          ? prev.filter((v) => v.id !== item.id)
          : [...prev, item];
      }),
  };
}

export type Selection = ReturnType<typeof useSelection>;
