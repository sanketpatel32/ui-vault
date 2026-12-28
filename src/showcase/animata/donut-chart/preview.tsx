import { useState } from "react";
import DonutChart from "./donut-chart";

export default function Preview() {
  const [value, setValue] = useState(68);
  return (
    <div className="grid justify-items-center gap-5">
      <DonutChart className="relative" size={180} progress={value} rounded>
        <output className="absolute inset-0 grid place-items-center text-3xl font-semibold tabular-nums">
          {value}%
        </output>
      </DonutChart>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        aria-label="Chart progress"
        aria-valuetext={value + " percent"}
        className="h-7 w-48 max-w-full cursor-pointer accent-green-500"
        onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
      />
    </div>
  );
}
