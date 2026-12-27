// UI Vault example · Embla Carousel 8.6.0 (MIT) · 2026-12-28
// https://www.embla-carousel.com/docs/v8/examples/predefined#default
"use client";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

const slides = [
  {
    name: "Jo Rivera",
    initials: "JR",
    role: "Product design",
    quote: "We put two versions side by side and finally agreed on which one made checkout easier.",
    accent: "#176c5f",
  },
  {
    name: "Sam Webb",
    initials: "SW",
    role: "Frontend engineering",
    quote: "I could try the date picker with a keyboard before I brought it into our codebase.",
    accent: "#6553b1",
  },
  {
    name: "Emi Chen",
    initials: "EC",
    role: "Design systems",
    quote:
      "New teammates start with the same tested examples, and we spend less time fixing tiny inconsistencies.",
    accent: "#a34d36",
  },
];
export default function Preview() {
  const [viewport, api] = useEmblaCarousel({
    loop: true,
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
  return (
    <section
      aria-label="Example testimonials"
      aria-roledescription="carousel"
      dir="ltr"
      className="w-full min-w-0 max-w-lg rounded-2xl border border-stone-300 bg-[#fffaf0] p-5 text-stone-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-stone-100"
    >
      <div className="mb-4 flex items-center gap-2">
        <div className="mr-auto text-xs font-semibold uppercase tracking-widest text-teal-800 dark:text-teal-300">
          Field notes
        </div>
        <button
          type="button"
          aria-label="Previous quote"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-zinc-300 bg-white text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-white"
          onClick={() => api?.scrollPrev()}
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
          aria-label="Next quote"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-zinc-300 bg-white text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-white"
          onClick={() => api?.scrollNext()}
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
        className="overflow-hidden rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <div className="flex touch-pan-y select-none">
          {slides.map((s, i) => (
            <figure
              key={s.name}
              role="group"
              aria-roledescription="slide"
              aria-label={i + 1 + " of " + slides.length}
              className="flex min-w-0 flex-[0_0_100%] flex-col justify-between gap-5 pr-2"
            >
              <blockquote className="font-serif text-xl leading-snug tracking-tight">
                “{s.quote}”
              </blockquote>
              <figcaption className="grid gap-0.5 text-sm">
                <strong>{s.name}</strong>
                <span className="text-xs text-stone-600 dark:text-stone-300">{s.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2.5 border-t border-stone-300 pt-4 dark:border-zinc-700">
        {slides.map((s, i) => (
          <button
            type="button"
            key={s.name}
            aria-current={active === i ? true : undefined}
            aria-label={"Read quote by " + s.name}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-xs font-semibold text-white aria-current:outline-2 aria-current:outline-offset-2 aria-current:outline-teal-700 focus-visible:ring-4 focus-visible:ring-sky-400 dark:aria-current:outline-teal-300"
            style={{ background: s.accent }}
            onClick={() => api?.scrollTo(i)}
          >
            {s.initials}
          </button>
        ))}
        <span role="status" className="ml-auto text-xs tabular-nums">
          <span className="sr-only">{slides[active].name} · </span>
          {active + 1} of {slides.length}
        </span>
      </div>
    </section>
  );
}
