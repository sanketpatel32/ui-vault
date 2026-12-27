import { useState } from "react";
import { Columns2 } from "lucide-react";
import type { EntrySummary } from "@/data";
import { alternativesFor } from "@/lib/alternatives";
import { ComparisonDialog } from "./comparison-dialog";

export function Alternatives({ entry }: { entry: EntrySummary }) {
  const [open, setOpen] = useState(false);
  const others = alternativesFor(entry);
  if (!others.length) return null;
  return (
    <>
      <button
        type="button"
        className="vault-control"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Columns2 size={15} />
        Compare alternatives ({others.length})
      </button>
      {open && <ComparisonDialog items={[entry, ...others]} onClose={() => setOpen(false)} />}
    </>
  );
}
