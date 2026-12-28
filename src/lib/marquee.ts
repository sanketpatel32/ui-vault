import ticker from "@/showcase/kiboui/marquee/ticker.tsx?raw";
import type { Ticker } from "@/showcase/kiboui/marquee/ticker";

export function marqueeLabels(text: string) {
  return text
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function tickerCode(props: Parameters<typeof Ticker>[0]) {
  const settings = JSON.stringify(props, null, 2)
    .replaceAll("\n", "\n  ")
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e");
  return (
    ticker.replace('from "./index"', 'from "@/components/kibo-ui/marquee"').trimEnd() +
    "\n\nexport default function LabelStrip() {\n  const settings: Settings = " +
    settings +
    ";\n  return <Ticker {...settings} />;\n}\n"
  );
}
