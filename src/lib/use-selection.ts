import { useMemo, useState } from "react";
import type { EntrySummary } from "@/data";
import { entryById } from "./registry";
import { draftSelection, selectItems, useStore } from "./store";

export function useSelection() {
  const [active, setActive] = useState(false);
  const draft = useStore(draftSelection);
  const ids = useMemo(() => new Set(draft), [draft]);
  const items = useMemo(
    () => (active ? draft.map((id) => entryById.get(id)!) : null),
    [active, draft],
  );
  return {
    items,
    ids,
    count: draft.length,
    temporary: draftSelection.isTemporary(),
    start: () => setActive(true),
    stop: () => setActive(false),
    toggle: (item: EntrySummary) => selectItems([item.id], !ids.has(item.id)),
    selectItems,
  };
}

export type Selection = ReturnType<typeof useSelection>;
