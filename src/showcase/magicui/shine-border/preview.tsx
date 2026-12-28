import { useState } from "react";
import { ShineBorder } from "./shine-border";
import { EffectPreview, EffectColor } from "@/components/effect-preview";

export default function Preview() {
  const [width, setWidth] = useState(3);
  const [color, setColor] = useState("#a78bfa");
  const options = { borderWidth: width, shineColor: [color, "#f9a8d4", "#38bdf8", color] };
  return (
    <EffectPreview
      name="ShineBorder"
      options={options}
      surface="relative grid h-52 w-full place-items-center overflow-hidden rounded-3xl bg-slate-950 text-white"
      extra={<EffectColor color={color} setColor={setColor} />}
      sliders={[
        { label: "Border width", value: width, onChange: setWidth, min: 1, max: 12, unit: " px" },
      ]}
      onReset={() => {
        setWidth(3);
        setColor("#a78bfa");
      }}
    >
      <ShineBorder {...options} />
    </EffectPreview>
  );
}
