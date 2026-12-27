import { SPINNERS } from "loading-dev";

export default function SpinnerCover({ id }: { id: string }) {
  const name = id.slice("loadingdev-".length) as keyof typeof SPINNERS;
  const Spinner = SPINNERS[name];
  return (
    <span
      aria-hidden
      className="spinner-cover grid w-full aspect-[840/456] place-items-center rounded-t-[13px] bg-[#101114] text-[#81f2cc]"
    >
      <Spinner size={56} />
    </span>
  );
}
