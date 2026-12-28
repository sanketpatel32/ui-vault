import { ImagePlus } from "lucide-react";
import type { useLocalPhoto } from "@/lib/use-local-photo";

export function PhotoButton({
  label,
  picker,
}: {
  label: string;
  picker: ReturnType<typeof useLocalPhoto>;
}) {
  return (
    <label className="relative inline-flex h-9 cursor-pointer items-center gap-1.5 overflow-hidden rounded-lg border border-border bg-panel px-3 text-xs font-medium text-fg focus-within:ring-2 focus-within:ring-ring pointer-coarse:h-11">
      <ImagePlus size={14} />
      {picker.busy ? "Reading…" : label}
      <input
        type="file"
        aria-label={label}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const f = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          if (f) void picker.choose(f);
        }}
      />
    </label>
  );
}
