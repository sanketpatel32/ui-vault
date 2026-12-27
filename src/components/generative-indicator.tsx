import { useEffect, useState } from "react";
import {
  InlineLoader,
  ImageLoader,
  TextLoader,
  type InlineLoaderVariant,
  type ImageLoaderVariant,
  type TextLoaderVariant,
} from "generative-loaders";
import "generative-loaders/styles.css";

export function GenerativeIndicator({
  id,
  paused,
  text = "Loading…",
}: {
  id: string;
  paused: boolean;
  text?: string;
}) {
  const [, kind, variant] = id.match(/^genloaders-(inline|text|image)-(.+)$/)!;
  const props = { paused, color: "currentColor" };
  if (kind === "image")
    return <ImageLoader {...props} variant={variant as ImageLoaderVariant} size={88} radius={12} />;
  if (kind === "inline")
    return <InlineLoader {...props} variant={variant as InlineLoaderVariant} size={42} />;
  return <TextLoader {...props} variant={variant as TextLoaderVariant} text={text} />;
}

export default function LoaderReplay({ id, name }: { id: string; name: string }) {
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    const stop = () => setEnded(true);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = setTimeout(stop, 4000);
    reduced.addEventListener("change", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      clearTimeout(timer);
      reduced.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, []);
  if (ended) return null;
  return (
    <span
      aria-hidden="true"
      className="preview-dots pointer-events-none absolute inset-0 grid place-items-center overflow-hidden rounded-t-[13px] bg-[#0e0f10] font-medium text-[#81f2cc] motion-reduce:hidden"
    >
      <span className="text-[clamp(1rem,8cqw,2rem)] leading-snug tracking-tight">
        <GenerativeIndicator paused={false} id={id} text={name.split(": ").at(-1)} />
      </span>
    </span>
  );
}
