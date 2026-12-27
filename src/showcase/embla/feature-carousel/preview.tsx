// UI Vault example · Embla Carousel 8.6.0 (MIT) · 2026-12-28
// https://www.embla-carousel.com/docs/v8/examples/predefined#y-axis
"use client";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

const slides = [
  {
    name: "Plan",
    headline: "Map the next release",
    detail: "Turn feedback into a short list of changes and assign each one an owner.",
    steps: ["Review feedback", "Choose scope", "Assign owners"],
  },
  {
    name: "Review",
    headline: "Check every screen",
    detail: "Try the full journey at different sizes, with a keyboard and in both themes.",
    steps: ["Mobile layout", "Keyboard paths", "Color contrast"],
  },
  {
    name: "Launch",
    headline: "Publish with confidence",
    detail: "Run the project checks and verify the public page before announcing the release.",
    steps: ["Build project", "Publish site", "Check live URL"],
  },
];

export default function Preview() {
  const [viewport, api] = useEmblaCarousel({
    loop: true,
    axis: "y",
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
      dir="ltr"
      aria-label="Release workflow"
      aria-roledescription="carousel"
      className="w-full max-w-lg min-w-0 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
    >
      <div className="mb-3 flex items-center gap-2">
        <h2 className="mr-auto font-semibold">Release checklist</h2>
        <button
          type="button"
          aria-label="Previous step"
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
            <path d="M4 13l6-6 6 6" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Next step"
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
            <path d="M4 7l6 6 6-6" />
          </svg>
        </button>
      </div>
      <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
        {slides.map((slide, i) => (
          <button
            key={slide.name}
            type="button"
            className="min-h-9 cursor-pointer rounded-md px-1 text-[13px] font-semibold aria-[current=step]:bg-white aria-[current=step]:shadow-sm dark:aria-[current=step]:bg-zinc-950"
            aria-current={active === i ? "step" : undefined}
            onClick={() => api?.scrollTo(i)}
          >
            {slide.name}
          </button>
        ))}
      </div>
      <div
        ref={viewport}
        role="group"
        tabIndex={0}
        aria-label="Slides. Use the up and down arrow keys."
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || e.metaKey || e.altKey || e.ctrlKey) return;
          if (e.key === "ArrowUp") {
            e.preventDefault();
            api?.scrollPrev(true);
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            api?.scrollNext(true);
          } else if (e.key === "Home" || e.key === "End") {
            e.preventDefault();
            api?.scrollTo(e.key === "Home" ? 0 : slides.length - 1, true);
          }
        }}
        className="h-[15.5rem] overflow-hidden rounded-xl bg-teal-50 text-teal-950 focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-teal-950 dark:text-teal-50"
      >
        <div className="flex h-full touch-pan-x select-none flex-col">
          {slides.map((s, i) => (
            <div
              key={s.name}
              role="group"
              aria-roledescription="slide"
              aria-label={i + 1 + " of " + slides.length}
              className="flex min-h-0 flex-[0_0_100%] flex-col justify-center p-4"
            >
              <p className="text-xs font-semibold uppercase tracking-widest opacity-80">
                0{i + 1} / {s.name}
              </p>
              <h3 className="mt-2 text-lg font-semibold leading-tight tracking-tight">
                {s.headline}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed">{s.detail}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {s.steps.map((step) => (
                  <li
                    key={step}
                    className="rounded-md border border-teal-700/30 bg-white/50 px-2 py-1 text-xs dark:border-teal-200/30 dark:bg-teal-900"
                  >
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">
        Step {active + 1} of {slides.length}, {slides[active].name}
      </p>
    </section>
  );
}
