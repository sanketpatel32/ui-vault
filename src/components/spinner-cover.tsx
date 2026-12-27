import { SPINNERS } from "loading-dev";

export default function SpinnerCover({ id, compact = false }: { id: string; compact?: boolean }) {
  const name = id.slice("loadingdev-".length) as keyof typeof SPINNERS;
  const Spinner = SPINNERS[name];
  return (
    <span
      aria-hidden
      className={
        "spinner-cover grid place-items-center bg-[#101114] text-[#81f2cc] " +
        (compact
          ? "h-12 w-[86px] shrink-0 rounded-md max-[420px]:hidden"
          : "w-full aspect-[840/456] rounded-t-[13px]")
      }
    >
      <Spinner size={compact ? 26 : 56} playState={compact ? "paused" : undefined} />
    </span>
  );
}
