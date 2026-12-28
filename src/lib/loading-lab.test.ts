import { expect, test, vi, afterEach } from "vite-plus/test";
import { filterIndicators, indicators, labSettings, runComparison, timeline } from "./loading-lab";
import { pageTitle } from "./page-title";

afterEach(() => {
  vi.useRealTimers();
});

test("shared simulations accept only live loaders and valid slider stops", () => {
  expect(pageTitle("/loaders/")).toBe("Loading Lab · UI Vault");
  expect(indicators).toHaveLength(239);
  for (const { id } of indicators)
    expect(labSettings(new URLSearchParams({ indicator: id })).indicator.id).toBe(id);
  const settings = labSettings(
    new URLSearchParams("indicator=genloaders-text-invalid&delay=-1&request=1e3&minimum=2010"),
  );
  expect(settings.indicator.id).toBe("loadingdev-orbit");
  expect(settings.timing).toEqual({ delay: 200, request: 350, minimum: 400 });
  expect(labSettings(new URLSearchParams("delay=0&request=5000&minimum=0")).timing).toEqual({
    delay: 0,
    request: 5000,
    minimum: 0,
  });
});

test("the visual picker filters real indicators by library, words and kind", () => {
  expect(filterIndicators("  ", "")).toEqual(indicators);
  expect(filterIndicators("", "amicro")).toHaveLength(132);
  expect(filterIndicators("  physics-WAVE ", "amicro").map((e) => e.id)).toEqual([
    "amicro-wave-physics-loader",
  ]);
  expect(filterIndicators("wave physics", "loadingdev")).toEqual([]);
  expect(filterIndicators("text: decode", "genloaders").map((e) => e.id)).toEqual([
    "genloaders-text-decode",
  ]);
  expect(filterIndicators("image bloom", "genloaders")).toEqual([]);
  expect(indicators.filter((item) => item.source !== "loadingdev" && !item.thumbnail)).toEqual([]);
});

test.each([
  [100, 200, 400, 0, 0],
  [200, 200, 400, 0, 0],
  [350, 200, 400, 400, 250],
  [800, 200, 400, 600, 0],
  [50, 0, 0, 50, 0],
  [50, 0, 2000, 2000, 1950],
])("request %i delay %i minimum %i", (request, delay, minimum, visible, extra) => {
  expect(timeline({ request, delay, minimum })).toEqual({ visible, extra, end: request + extra });
});

test("the run waits, shows the indicator, holds it and finishes at the predicted time", () => {
  vi.useFakeTimers();
  const log: string[] = [];
  runComparison({ request: 350, delay: 200, minimum: 400 }, (phase) => log.push(phase));
  vi.advanceTimersByTime(199);
  expect(log).toEqual(["waiting"]);
  vi.advanceTimersByTime(400);
  expect(log).toEqual(["waiting", "visible", "holding"]);
  vi.advanceTimersByTime(1);
  expect(log.at(-1)).toBe("done");
});

test("a fast run never flashes, and a cancelled run cannot finish over its replacement", () => {
  vi.useFakeTimers();
  const log: string[] = [];
  const update = (phase: string) => {
    log.push(phase);
  };
  const cancel = runComparison({ request: 350, delay: 0, minimum: 400 }, update);
  cancel();
  runComparison({ request: 200, delay: 200, minimum: 400 }, update);
  vi.runAllTimers();
  expect(log).toEqual(["visible", "waiting", "done"]);
});
