import { ListChecks, ListPlus } from "lucide-react";
import type { EntrySummary } from "@/data";
import { sourceById } from "@/lib/registry";
import { draftSelection, selectItems, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ShortlistButton({
  entry,
  compact = false,
}: {
  entry: EntrySummary;
  compact?: boolean;
}) {
  const selected = useStore(draftSelection).includes(entry.id);
  const action = selected ? "Remove from shortlist" : "Add to shortlist";
  const Icon = selected ? ListChecks : ListPlus;
  return (
    <button
      type="button"
      className={cn(compact ? "vault-icon" : "vault-control", selected && "text-accent-text")}
      aria-pressed={selected}
      aria-label={action + " — " + entry.name + " from " + sourceById.get(entry.source)?.name}
      title={action}
      onClick={() => selectItems([entry.id], !selected)}
    >
      <Icon size={17} />
      {!compact && (
        <span className="hidden sm:inline">{selected ? "Shortlisted" : "Add to shortlist"}</span>
      )}
    </button>
  );
}
