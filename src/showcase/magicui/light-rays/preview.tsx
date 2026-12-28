import { useState } from "react";
import { LightRays } from "./light-rays";
import { EffectPreview, EffectColor } from "@/components/effect-preview";

export default function Preview() {
  const [count, setCount] = useState(10);
  const [blur, setBlur] = useState(6);
  const [color, setColor] = useState("#559efe");
  const options = {
    count,
    blur,
    color,
    length: "150%",
    speed: 5,
    className: "[&_.mix-blend-screen]:w-20",
  };
  return (
    <EffectPreview
      name="LightRays"
      options={options}
      surface="relative h-64 w-full overflow-hidden rounded-2xl bg-[#071529]"
      extra={<EffectColor color={color} setColor={setColor} />}
      sliders={[
        { label: "Rays", value: count, onChange: setCount, min: 1, max: 20 },
        { label: "Blur", value: blur, onChange: setBlur, min: 0, max: 40, unit: " px" },
      ]}
      onReset={() => {
        setCount(10);
        setBlur(6);
        setColor("#559efe");
      }}
    >
      <LightRays {...options} />
    </EffectPreview>
  );
}
