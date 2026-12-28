import { useState } from "react";
import { NoiseTexture } from "./noise-texture";
import { EffectPreview } from "@/components/effect-preview";

export default function Preview() {
  const [frequency, setFrequency] = useState(0.45);
  const [noiseOpacity, setOpacity] = useState(0.75);
  const [slope, setSlope] = useState(1);
  const options = { frequency, noiseOpacity, slope, octaves: 3 };
  return (
    <EffectPreview
      name="NoiseTexture"
      options={options}
      surface="relative h-64 w-full overflow-hidden rounded-2xl bg-linear-to-br from-fuchsia-400 via-orange-400 to-amber-200"
      sliders={[
        {
          label: "Frequency",
          value: frequency,
          onChange: setFrequency,
          min: 0.05,
          max: 1,
          step: 0.05,
        },
        { label: "Opacity", value: noiseOpacity, onChange: setOpacity, min: 0, max: 1, step: 0.05 },
        { label: "Contrast", value: slope, onChange: setSlope, min: 0.1, max: 2, step: 0.1 },
      ]}
      onReset={() => {
        setFrequency(0.45);
        setOpacity(0.75);
        setSlope(1);
      }}
    >
      <NoiseTexture {...options} />
    </EffectPreview>
  );
}
