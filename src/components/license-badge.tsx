import type { License } from "@/data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { LICENSE_LABEL } from "@/lib/license";

const LICENSE_COLOR: Record<License, string> = {
  mit: "bg-emerald-400",
  "mit-commons-clause": "bg-teal-400",
  free: "bg-sky-400",
  freemium: "bg-amber-400",
  paid: "bg-rose-400",
};

export function LicenseBadge({ license, className }: { license: License; className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 bg-transparent font-medium text-muted-fg", className)}
      title={`License: ${LICENSE_LABEL[license]}`}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", LICENSE_COLOR[license])} />
      {LICENSE_LABEL[license]}
    </Badge>
  );
}
