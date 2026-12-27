export const accents = {
  default: "",
  blue: "#386bea",
  violet: "#8b5cf6",
  coral: "#e45256",
  amber: "#f5ae27",
  mint: "#39d99c",
} as const;

export type Hex = `#${string}`;
export type Accent = keyof typeof accents | Hex;

export function parseHex(value: string): Hex | undefined {
  const hex = value.trim().replace(/^#/, "").toLowerCase();
  if (!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/.test(hex)) return;
  return hex.length === 3 ? `#${hex.replace(/./g, "$&$&")}` : `#${hex}`;
}

export function parseAccent(value: string): Accent {
  if (Object.hasOwn(accents, value)) return value as keyof typeof accents;
  return parseHex(value) ?? "default";
}

function linear(value: number) {
  const channel = value / 255;
  return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
}

function luminance(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => linear(Number.parseInt(color.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function formatContrast(value: number) {
  return (Math.floor(value * 100) / 100).toFixed(2) + "∶1";
}

export function contrast(foreground: Hex, background: Hex) {
  const a = luminance(foreground),
    b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// Use the chosen text color, or compare black and white against the accent.
export function accentPair(accent: Accent, ink?: Hex) {
  const color = accent.startsWith("#") ? parseHex(accent) : accents[accent as keyof typeof accents];
  if (!color) return null;
  if (ink) return { color, ink, ratio: contrast(ink, color) };
  const brightness = luminance(color);
  const black = (brightness + 0.05) / 0.05;
  const white = 1.05 / (brightness + 0.05);
  return { color, ink: black > white ? "#000000" : "#ffffff", ratio: Math.max(black, white) };
}

export function accentCss(pair: NonNullable<ReturnType<typeof accentPair>>) {
  return [
    ":root, .dark {",
    "  --primary: " + pair.color + ";",
    "  --primary-foreground: " + pair.ink + ";",
    "  --accent: var(--primary);",
    "  --accent-solid: var(--primary);",
    "  --accent-fg: var(--primary-foreground);",
    "  --accent-foreground: var(--primary-foreground);",
    "  --ring: var(--primary);",
    "}",
  ].join("\n");
}
