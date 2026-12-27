export const devices = [
  { name: "Phone", width: 390, height: 844 },
  { name: "Tablet", width: 768, height: 1024 },
  { name: "Laptop", width: 1280, height: 800 },
  { name: "Desktop", width: 1440, height: 900 },
];
export const accents = {
  default: "",
  blue: "#386bea",
  violet: "#8b5cf6",
  coral: "#e45256",
  amber: "#f5ae27",
  mint: "#39d99c",
};

export const minDimension = 240;
export const maxDimension = 2560;
export function dimension(raw: string | null, fallback: number) {
  const n = Number(raw);
  return Number.isInteger(n) && n >= minDimension && n <= maxDimension ? n : fallback;
}

export function viewportSettings(params: URLSearchParams, theme: "dark" | "light") {
  const mode = params.get("theme");
  const color = params.get("accent") ?? "";
  return {
    width: dimension(params.get("w"), devices[2].width),
    height: dimension(params.get("h"), devices[2].height),
    theme: mode === "light" || mode === "dark" ? mode : theme,
    accent: Object.hasOwn(accents, color) ? (color as keyof typeof accents) : ("default" as const),
    dots: params.get("surface") === "dots",
    split: params.get("compare") === "themes",
    fit: params.get("zoom") !== "100",
  };
}
export type Viewport = ReturnType<typeof viewportSettings>;
export function viewportQuery(settings: Viewport) {
  const params = new URLSearchParams({
    w: String(settings.width),
    h: String(settings.height),
    theme: settings.theme,
  });
  if (settings.accent !== "default") params.set("accent", settings.accent);
  if (settings.split) params.set("compare", "themes");
  if (settings.dots) params.set("surface", "dots");
  if (!settings.fit) params.set("zoom", "100");
  return params.toString();
}
export function fitScale(settings: Viewport, available: { width: number; height: number }) {
  if (!settings.fit || !available.width || !available.height) return 1;
  return Math.min(1, available.width / settings.width, available.height / settings.height);
}
