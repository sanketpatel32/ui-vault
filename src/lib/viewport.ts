import { parseAccent, parseHex } from "./accent";
import { gradientKey, readGradient } from "./gradient";

export const devices = [
  { name: "Phone", width: 390, height: 844 },
  { name: "Tablet", width: 768, height: 1024 },
  { name: "Laptop", width: 1280, height: 800 },
  { name: "Desktop", width: 1440, height: 900 },
];

export const defaultScreens = devices.slice(0, 3).map((d) => d.name);
function readScreens(params: URLSearchParams) {
  if (params.get("compare") !== "devices") return [];
  const names = new Set(params.get("screens")?.toLowerCase().split(","));
  const selected = devices.filter((d) => names.has(d.name.toLowerCase())).map((d) => d.name);
  return selected.length === 2 || selected.length === 3 ? selected : defaultScreens;
}

export function toggleScreen(screens: string[], name: string) {
  const selected = new Set(screens);
  if (selected.has(name)) selected.delete(name);
  else selected.add(name);
  if (selected.size < 2 || selected.size > 3 || !devices.some((d) => d.name === name))
    return screens;
  return devices.filter((d) => selected.has(d.name)).map((d) => d.name);
}

export const textSizes = [100, 125, 150, 200];
export const minDimension = 240;
export const maxDimension = 2560;
export function dimension(raw: string | null, fallback: number) {
  const n = Number(raw);
  return Number.isInteger(n) && n >= minDimension && n <= maxDimension ? n : fallback;
}

export function viewportSettings(params: URLSearchParams, theme: "dark" | "light") {
  const mode = params.get("theme");
  const text = Number(params.get("text"));
  const accent = parseAccent(params.get("accent") ?? "");
  const surface = params.get("surface");
  return {
    width: dimension(params.get("w"), devices[2].width),
    height: dimension(params.get("h"), devices[2].height),
    theme: mode === "light" || mode === "dark" ? mode : theme,
    accent,
    ink: accent === "default" ? undefined : parseHex(params.get("ink") ?? ""),
    dots: surface === "dots",
    backdrop: surface?.startsWith("solid.") ? parseHex(surface.slice(6)) : readGradient(surface),
    screens: readScreens(params),
    rtl: params.get("dir") === "rtl",
    text: textSizes.includes(text) ? text : 100,
    split: params.get("compare") === "themes",
    fit: params.get("zoom") !== "100",
  };
}
export type Viewport = ReturnType<typeof viewportSettings>;
// The optional comparison partner belongs to a link, not a reusable setup.
export function viewportQuery(settings: Viewport, partner?: string) {
  const params = new URLSearchParams({
    w: String(settings.width),
    h: String(settings.height),
    theme: settings.theme,
  });
  if (settings.accent !== "default") {
    params.set("accent", settings.accent);
    if (settings.ink) params.set("ink", settings.ink);
  }
  if (settings.screens.length) {
    params.set("compare", "devices");
    params.set("screens", settings.screens.join(",").toLowerCase());
  } else if (settings.split) params.set("compare", "themes");
  else if (partner) params.set("with", partner);
  if (settings.rtl) params.set("dir", "rtl");
  if (settings.text !== 100) params.set("text", String(settings.text));
  const { backdrop } = settings;
  if (backdrop)
    params.set(
      "surface",
      typeof backdrop === "string" ? "solid." + backdrop.slice(1) : gradientKey(backdrop),
    );
  else if (settings.dots) params.set("surface", "dots");
  if (!settings.fit) params.set("zoom", "100");
  return params.toString();
}
export function fitScale(settings: Viewport, available: { width: number; height: number }) {
  if (!settings.fit || !available.width || !available.height) return 1;
  return Math.min(1, available.width / settings.width, available.height / settings.height);
}
