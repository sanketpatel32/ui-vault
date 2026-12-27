import { Bookmark } from "lucide-react";
import { favorites, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { entryById, sourceById } from "@/lib/registry";

export function StarButton({ id, className }: { id: string; className?: string }) {
  const active = useStore(favorites).includes(id);
  const entry = entryById.get(id);
  const name = entry ? entry.name + " from " + sourceById.get(entry.source)?.name : "component";
  const label = active ? "Remove " + name + " from saved" : "Save " + name;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn("vault-icon", active && "text-accent-text", className)}
      onClick={() => favorites.toggle(id)}
    >
      <Bookmark size={17} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
