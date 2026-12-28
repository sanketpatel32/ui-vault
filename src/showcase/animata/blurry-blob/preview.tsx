import BlurryBlob from "./blurry-blob";

export default function Preview() {
  return (
    <div className="relative isolate grid h-72 w-full max-w-lg place-items-center overflow-hidden rounded-2xl border border-border bg-panel">
      <div aria-hidden className="absolute left-1/2 top-full -translate-x-1/2">
        <BlurryBlob
          firstBlobColor="bg-violet-400"
          secondBlobColor="bg-sky-400"
          className="mix-blend-normal rounded-full opacity-75"
        />
      </div>
      <span className="relative rounded-full border border-white/50 bg-white/90 px-5 py-2 font-semibold tracking-tight text-zinc-950">
        Blurry Blob
      </span>
    </div>
  );
}
