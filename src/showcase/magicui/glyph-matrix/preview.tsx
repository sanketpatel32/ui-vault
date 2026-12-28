import { useState } from "react";
import { GlyphMatrix } from "./glyph-matrix";
import { EffectPreview, EffectColor } from "@/components/effect-preview";

export default function Preview() {
  const [cellSize, setCellSize] = useState(18);
  const [interval, setIntervalMs] = useState(180);
  const [color, setColor] = useState("#60ffac");
  const options = { cellSize, interval, color, fadeBottom: 0.45 };
  return (
    <EffectPreview
      name="GlyphMatrix"
      options={options}
      surface="relative h-64 w-full overflow-hidden rounded-2xl bg-[#06151a]"
      extra={<EffectColor color={color} setColor={setColor} />}
      sliders={[
        {
          label: "Cell size",
          value: cellSize,
          onChange: setCellSize,
          min: 10,
          max: 44,
          unit: " px",
        },
        {
          label: "Interval",
          value: interval,
          onChange: setIntervalMs,
          min: 100,
          max: 1000,
          step: 20,
          unit: " ms",
        },
      ]}
      onReset={() => {
        setCellSize(18);
        setIntervalMs(180);
        setColor("#60ffac");
      }}
    >
      <GlyphMatrix {...options} />
    </EffectPreview>
  );
}
