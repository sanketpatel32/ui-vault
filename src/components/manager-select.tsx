import { ChevronDown } from "lucide-react";
import { managers, type PackageManager } from "@/lib/install";
import { installPreference, useManager } from "@/lib/store";
import { cn } from "@/lib/utils";

const names: Record<PackageManager, string> = {
  original: "Original",
  npm: "npm",
  pnpm: "pnpm",
  yarn: "Yarn",
  bun: "Bun",
};

export function ManagerSelect({ className }: { className?: string }) {
  const manager = useManager();
  return (
    <label
      title="Package manager for all install commands"
      className={cn(
        "relative inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium focus-within:ring-2 focus-within:ring-ring",
        className,
      )}
    >
      {names[manager]}
      <ChevronDown size={13} />
      <select
        aria-label="Package manager"
        value={manager}
        onChange={(e) => installPreference.replace([e.target.value as PackageManager])}
        className="absolute inset-0 w-full cursor-pointer bg-panel text-fg opacity-0"
      >
        {managers.map((key) => (
          <option key={key} value={key}>
            {key === "yarn" ? "Yarn 2+" : names[key]}
          </option>
        ))}
      </select>
    </label>
  );
}
