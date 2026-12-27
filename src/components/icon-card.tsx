import type { Collection } from "@/lib/store";
import { CollectionNote } from "./collection-note";
import type { EntrySummary } from "@/data";
import { Link } from "react-router-dom";
import { Check, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { loadIcon, iconUrl } from "@/lib/icon-svg";
import { CopyAction } from "./copy-action";
import { StarButton } from "./star-button";
import { CollectionButton } from "./collection-button";

export function IconCard({
  entry,
  project,
  selected,
  onSelect,
  onView,
}: {
  entry: EntrySummary;
  project?: Collection;
  selected?: boolean;
  onSelect?: () => void;
  onView: () => void;
}) {
  const slug = entry.id.slice("itshover-".length);
  const label = entry.name.replace(/ Icon$/, "");
  const quick = "Quick view — " + entry.name + " from Its Hover";
  return (
    <article className={cn("entry-card min-w-0", selected && "ring-2 ring-accent-solid")}>
      <button
        type="button"
        aria-label={onSelect ? "Select " + entry.name : quick}
        onClick={onSelect ?? onView}
        aria-pressed={selected}
        aria-haspopup={onSelect ? undefined : "dialog"}
        className="relative grid h-24 place-items-center rounded-t-[13px] bg-bg cursor-pointer sm:h-28"
      >
        <img
          className="size-10 dark:invert"
          width="40"
          height="40"
          src={iconUrl(slug, import.meta.env.BASE_URL)}
          alt=""
          loading="lazy"
        />
        {onSelect && (
          <span
            aria-hidden
            className={cn(
              "absolute right-2 top-2 grid size-5 place-items-center rounded-md border border-faint-fg",
              selected && "bg-accent-solid text-accent-fg border-accent-solid",
            )}
          >
            {selected && <Check size={14} />}
          </span>
        )}
      </button>
      <h2 className="flex-1 px-2 pt-2.5 text-center text-[.8125rem] font-medium [overflow-wrap:anywhere]">
        <Link
          className="hover:text-accent-text"
          to={"/component/" + entry.id}
          state={{ fromCatalog: true }}
        >
          {label}
        </Link>
      </h2>
      <div className="flex items-center justify-center gap-0.5 px-1 py-1.5">
        {onSelect ? (
          <button
            type="button"
            className="vault-icon"
            aria-haspopup="dialog"
            aria-label={quick}
            onClick={onView}
            title="Quick view"
          >
            <Eye size={16} />
          </button>
        ) : (
          <>
            <CopyAction
              text={() => loadIcon(slug, { base: import.meta.env.BASE_URL })}
              label={"Copy " + label + " SVG"}
            />
            <CollectionButton entry={entry} />
            <StarButton id={entry.id} />
          </>
        )}
      </div>
      {project && <CollectionNote key={project.id} project={project} entry={entry} />}
    </article>
  );
}
