import { entries, type EntrySummary } from "@/data";

export function isAmicroLoader(item: EntrySummary) {
  return item.source === "amicro" && item.sourceCategory === "Loading";
}

export function isIndicator(item: EntrySummary) {
  return (
    !!item.previewKey &&
    (item.source === "loadingdev" || item.source === "genloaders" || isAmicroLoader(item))
  );
}

export const indicators = entries.filter(isIndicator).sort((a, b) => a.name.localeCompare(b.name));
export function filterIndicators(query: string, source: string) {
  const words = query
    .toLowerCase()
    .trim()
    .split(/[\s.:_-]+/);
  return indicators.filter((item) => {
    if (source && item.source !== source) return false;
    const text = [item.name, item.id, item.sourceCategory, ...item.tags].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export const controls = [
  { key: "request", label: "Request duration", min: 50, max: 5000, initial: 350 },
  { key: "delay", label: "Show after", min: 0, max: 1500, initial: 200 },
  { key: "minimum", label: "Minimum visible time", min: 0, max: 2000, initial: 400 },
] as const;

export type Timing = Record<(typeof controls)[number]["key"], number>;

export function labSettings(query: URLSearchParams) {
  const indicator =
    indicators.find((item) => item.id === query.get("indicator")) ??
    indicators.find((item) => item.id === "loadingdev-orbit")!;
  const timing = {} as Timing;
  for (const { key, min, max, initial } of controls) {
    const raw = query.get(key) ?? "";
    const n = Number(raw);
    timing[key] = /^\d+$/.test(raw) && n >= min && n <= max && n % 50 === 0 ? n : initial;
  }
  return { indicator, timing };
}

export function timeline({ request, delay, minimum }: Timing) {
  const visible = request <= delay ? 0 : Math.max(request - delay, minimum);
  const end = visible ? delay + visible : request;
  return { visible, end, extra: end - request };
}

export type Phase = "waiting" | "visible" | "holding" | "done";
export function runComparison(timing: Timing, update: (phase: Phase) => void) {
  const { request, delay } = timing;
  const { visible, extra, end } = timeline(timing);
  const timers: ReturnType<typeof setTimeout>[] = [];
  update(delay ? "waiting" : "visible");
  if (visible && delay) timers.push(setTimeout(() => update("visible"), delay));
  if (extra) timers.push(setTimeout(() => update("holding"), request));
  const finish = setTimeout(() => update("done"), end);
  timers.push(finish);
  return () => timers.forEach(clearTimeout);
}
