import qr from "qrcode";

export const levels = { L: "Low", M: "Medium", Q: "Quartile", H: "High" } as const;
export type Level = keyof typeof levels;

export function qrIssue(text: string, level: Level) {
  if (!text.trim()) return "Enter text or a URL.";
  // Even the largest QR symbol holds at most 7,089 digits. Let the actual
  // encoder decide capacity for mixed scripts and error correction levels.
  if (text.length <= 7089) {
    try {
      qr.create(text, { errorCorrectionLevel: level });
      return "";
    } catch {
      /* Invalid Unicode or over capacity. */
    }
  }
  return "This won’t fit. Shorten the text or reduce error correction.";
}

export function qrExample(text: string, level: Level) {
  const data = JSON.stringify(text).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e");
  return [
    '<div className="aspect-square w-56 max-w-full bg-white">',
    '  <div className="size-full p-[14%]">',
    "    <QRCode data={" +
      data +
      '} robustness="' +
      level +
      '" foreground="oklch(0 0 0)" background="oklch(1 0 0)" />',
    "  </div>",
    "</div>",
  ].join("\n");
}

export function qrSVG(text: string, level: Level) {
  return qr.toString(text, { type: "svg", margin: 4, errorCorrectionLevel: level });
}
export function qrPNG(text: string, level: Level) {
  return qr.toDataURL(text, {
    type: "image/png",
    margin: 4,
    scale: 8,
    errorCorrectionLevel: level,
  });
}
