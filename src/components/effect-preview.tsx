import { useState, type ReactNode } from "react";
import { CopyAction } from "@/components/copy-action";
import { Button } from "@/components/ui/button";
import { effectExample, type EffectName } from "@/lib/effect-example";

type Slider = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
};

type Props = {
  name: EffectName;
  surface: string;
  options: Parameters<typeof effectExample>[2];
  sliders: Slider[];
  children: ReactNode;
  extra?: ReactNode;
  onReset: () => void;
};

export function EffectPreview({
  name,
  surface,
  options,
  sliders,
  children,
  extra,
  onReset,
}: Props) {
  const [show, setShow] = useState(true);
  return (
    <div className="grid w-full min-w-0 max-w-2xl grid-cols-1 gap-3 text-xs">
      <div className={surface}>
        {show && children}
        {name === "ShineBorder" && (
          <span className="pointer-events-none absolute text-sm text-slate-300">Shine Border</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {sliders.map(({ label, min, max, step, value, onChange, unit }) => (
          <label key={label} className="min-w-28 flex-1">
            <span className="flex items-center justify-between gap-1">
              {label}
              <span className="tabular-nums text-muted-fg">
                {value}
                {unit}
              </span>
            </span>
            <input
              type="range"
              aria-label={label}
              aria-valuetext={value + (unit ?? "")}
              className="block h-8 w-full min-w-0 accent-accent-solid"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => onChange(e.target.valueAsNumber)}
            />
          </label>
        ))}
        {extra}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex min-h-9 cursor-pointer items-center gap-2">
          <input
            className="size-4 accent-accent-solid"
            type="checkbox"
            checked={show}
            onChange={(e) => setShow(e.target.checked)}
          />
          Show effect
        </label>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() => {
              onReset();
              setShow(true);
            }}
          >
            Reset
          </Button>
          <CopyAction label="Copy JSX" showLabel text={effectExample(name, surface, options)} />
        </div>
      </div>
    </div>
  );
}

export function EffectColor({
  color,
  setColor,
}: {
  color: string;
  setColor: (color: string) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      Color
      <input
        type="color"
        className="size-10 cursor-pointer rounded-lg bg-transparent"
        value={color}
        onChange={(e) => setColor(e.currentTarget.value)}
      />
    </label>
  );
}
