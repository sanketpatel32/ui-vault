// UI Vault example · Embla Carousel 8.6.0 (MIT) · 2026-12-28
// https://www.embla-carousel.com/docs/v8/examples/predefined#thumbnails
"use client";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

export type GalleryImage = { src: string; alt: string; caption: string };
type Props = {
  title: string;
  slides: GalleryImage[];
  fit: "contain" | "cover";
  shape: "wide" | "square" | "portrait";
};

export function Gallery({ title, slides, fit, shape }: Props) {
  const [viewport, api] = useEmblaCarousel({
    loop: slides.length > 2,
    duration: 16,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!api) return;
    const sync = () => setActive(api.selectedScrollSnap());
    api.on("select", sync).on("reInit", sync);
    return () => {
      api.off("select", sync).off("reInit", sync);
    };
  }, [api]);
  if (!slides.length) return <p>Add a photo to preview the gallery.</p>;
  const selected = Math.min(active, slides.length - 1);
  const current = slides[selected];
  return (
    <section
      aria-label={title}
      aria-roledescription="carousel"
      dir="ltr"
      className="w-full min-w-0 max-w-lg rounded-2xl border border-zinc-200 bg-white p-3 text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
    >
      <div className="mb-3 flex items-center gap-2">
        <h2 dir="auto" className="mr-auto min-w-0 text-sm font-semibold [overflow-wrap:anywhere]">
          {title}
        </h2>
        {slides.length > 1 && (
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous image"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-zinc-300 bg-white text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-white"
              onClick={() =>
                slides.length === 2 ? api?.scrollTo(1 - selected) : api?.scrollPrev()
              }
            >
              <svg
                aria-hidden="true"
                width="17"
                height="17"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              >
                <path d="M13 4l-6 6 6 6" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Next image"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-zinc-300 bg-white text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-white"
              onClick={() =>
                slides.length === 2 ? api?.scrollTo(1 - selected) : api?.scrollNext()
              }
            >
              <svg
                aria-hidden="true"
                width="17"
                height="17"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              >
                <path d="M7 4l6 6-6 6" />
              </svg>
            </button>
          </div>
        )}
      </div>
      <div
        ref={viewport}
        role="group"
        tabIndex={0}
        aria-label="Slides. Use the left and right arrow keys."
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || e.metaKey || e.altKey || e.ctrlKey) return;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            api?.scrollPrev(true);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            api?.scrollNext(true);
          } else if (e.key === "Home" || e.key === "End") {
            e.preventDefault();
            api?.scrollTo(e.key === "Home" ? 0 : slides.length - 1, true);
          }
        }}
        className="overflow-hidden rounded-xl bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-zinc-950"
      >
        <div className="flex touch-pan-y select-none">
          {slides.map((image, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={i + 1 + " of " + slides.length}
              className="min-w-0 flex-[0_0_100%]"
              style={{ aspectRatio: shape === "wide" ? "2.4" : shape === "portrait" ? "4/5" : "1" }}
            >
              <img
                alt={image.alt}
                src={image.src}
                draggable={false}
                style={{ objectFit: fit }}
                className="size-full"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2 text-xs" role="status">
        <p dir="auto" className="min-w-0 text-[.8125rem] font-medium [overflow-wrap:anywhere]">
          {current.caption || current.alt}
        </p>
        <span className="shrink-0 tabular-nums text-zinc-600 dark:text-zinc-300">
          {selected + 1} of {slides.length}
        </span>
      </div>
      {slides.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose an image">
          {slides.map((slide, i) => (
            <button
              key={i}
              aria-current={i === selected ? true : undefined}
              aria-label={"Show image " + (i + 1) + ", " + (slide.caption || slide.alt)}
              type="button"
              className="h-10 w-14 cursor-pointer overflow-hidden rounded-md border border-zinc-400 aria-current:outline-2 aria-current:outline-offset-2 aria-current:outline-teal-600 focus-visible:ring-4 focus-visible:ring-sky-500"
              onClick={() => api?.scrollTo(i)}
            >
              <img alt="" src={slide.src} draggable={false} className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

const samples = [
  ["Orbit", "Coral sun and thin concentric arcs on indigo", "#1c1e56", "#ed625a", "#ffe0ac"],
  ["Folio", "Layered green arches and a lemon yellow circle", "#146357", "#fcdd72", "#c0f0c9"],
  ["Ember", "Soft pink sun on a rust and cream print", "#903c34", "#ffc2a8", "#fff0bb"],
  ["Tidal", "Overlapping blue circles with a mint focal point", "#173865", "#7ce2cb", "#7db7fb"],
].map(([caption, alt, base, accent, ink], i) => {
  const lines = Array.from(
    { length: 22 },
    (_, k) =>
      '<circle cx="' +
      (i % 2 ? 585 : 230) +
      '" cy="298" r="' +
      (85 + k * 12) +
      '" stroke="' +
      ink +
      '" stroke-width="4" fill="none"/>',
  ).join("");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="400" viewBox="0 0 960 400"><rect width="960" height="400" fill="' +
    base +
    '"/>' +
    lines +
    '<circle cx="' +
    (i % 2 ? 265 : 675) +
    '" cy="158" r="130" fill="' +
    accent +
    '"/><path d="M0 383Q325 173 598 305T960 260V400H0Z" fill="' +
    ink +
    '"/><path d="M84 400Q326 320 610 351T960 312V400Z" fill="' +
    accent +
    '"/></svg>';
  return { caption, alt, src: "data:image/svg+xml," + encodeURIComponent(svg) };
});
export const sampleGallery: Props = {
  title: "Studio prints",
  slides: samples,
  shape: "wide",
  fit: "cover",
};
export default function Preview() {
  return <Gallery {...sampleGallery} />;
}
