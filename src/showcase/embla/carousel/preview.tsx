// UI Vault example · Embla Carousel 8.6.0 (MIT) · 2026-12-28
// https://www.embla-carousel.com/docs/v8/examples/predefined#loop
"use client";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

const slides = [
  {
    name: "Highland lakes",
    trail: "Glen trail",
    length: "7.2 km",
    sky: "#769cd7",
    haze: "#ffd4aa",
    ridge: "#74649e",
    forest: "#3a4268",
    water: "#5367a2",
    sun: 390,
  },
  {
    name: "Alpine pass",
    trail: "Sierra walk",
    length: "11 km",
    sky: "#a75f88",
    haze: "#ffac7c",
    ridge: "#bb6574",
    forest: "#442c51",
    water: "#a35164",
    sun: 155,
  },
  {
    name: "Northern fjords",
    trail: "Fjord path",
    length: "4.8 km",
    sky: "#274380",
    haze: "#98e4df",
    ridge: "#527e98",
    forest: "#14364b",
    water: "#267383",
    sun: 305,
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
      dir="ltr"
      className="w-full min-w-0 max-w-lg rounded-2xl border border-zinc-200 bg-white p-3 text-zinc-950 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
      aria-label="Weekend hikes"
      aria-roledescription="carousel"
    >
      <div className="mb-3 flex items-center gap-2">
        <h2 className="mr-auto text-sm font-semibold">Weekend hikes</h2>
        <button
          type="button"
          aria-label="Previous slide"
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
          aria-label="Next slide"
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
        className="overflow-hidden overscroll-x-contain rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <div className="flex touch-pan-y select-none">
          {slides.map((slide, i) => (
            <div
              key={slide.name}
              role="group"
              aria-roledescription="slide"
              aria-label={i + 1 + " of " + slides.length}
              className="relative min-w-0 flex-[0_0_100%] overflow-hidden text-white"
            >
              <div
                className="relative h-48 overflow-hidden"
                style={{
                  background:
                    "linear-gradient(" +
                    slide.sky +
                    "," +
                    slide.haze +
                    " 67%," +
                    slide.water +
                    " 68%)",
                }}
              >
                <svg
                  viewBox="0 0 500 200"
                  className="size-full"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                >
                  <circle cx={slide.sun} cy="66" r="31" fill="#fff1b8" />
                  <path
                    d="M0 84L93 35l77 68 43-33 73 52 56-42 53 11 58-38 47 44v45H0Z"
                    fill={slide.ridge}
                  />
                  <path
                    d="M65 68l28-33 41 36-27-11-11 5-6-12-6 10-6-3zm371 8 17-23 19 18-16-5-8 7-3-5Z"
                    fill="#fff5db"
                    opacity=".86"
                  />
                  <path
                    d="M0 87l91 19 28-4 54 17 56 12 37 2-266 12zm500 12-44 3-59 19-68 11-54 4 225 13Z"
                    fill={slide.forest}
                  />
                  <path
                    d="M157 146h87m-25 6h109m-130 5h129m-37 7h62m-146 5h35"
                    stroke="#fff4cf"
                    opacity=".65"
                    strokeLinecap="round"
                  />
                  <path
                    fill="#102439"
                    d="M0 111q56 17 117 42l81 20 111 29H0Zm500 15-80 43-90 32h170Z"
                  />
                  {Array.from({ length: 22 }, (_, n) => {
                    const x = n < 12 ? n * 9 : 500 - (n - 12) * 8;
                    const y = n < 12 ? 114 + n * 3 : 125 + (n - 12) * 5;
                    return (
                      <path
                        key={n}
                        d="M0 0l-4 14h2l-6 14h4l-8 14h24L4 28h4L2 14h2Z"
                        transform={
                          "translate(" +
                          x +
                          " " +
                          (y - 25) +
                          ") scale(" +
                          (0.7 + (n % 5) * 0.17) +
                          ")"
                        }
                        fill="#102439"
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-slate-950 via-slate-950/80 to-transparent px-5 pt-12 pb-4">
                  <p className="text-xl font-semibold tracking-tight">{slide.name}</p>
                  <p className="mt-1 text-xs text-slate-200">
                    {slide.trail} · {slide.length}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 px-1">
        <p role="status" className="text-xs tabular-nums">
          {active + 1} of {slides.length}
          <span className="sr-only"> · {slides[active].name}</span>
        </p>
        <div className="flex">
          {slides.map((slide, i) => (
            <button
              key={slide.name}
              className="grid size-8 cursor-pointer place-items-center rounded-full"
              aria-label={"Show " + slide.name}
              aria-current={i === active ? true : undefined}
              type="button"
              onClick={() => api?.scrollTo(i)}
            >
              <span
                className={
                  i === active
                    ? "h-2 w-5 rounded-full bg-teal-700 dark:bg-teal-300"
                    : "size-2 rounded-full bg-zinc-500"
                }
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
