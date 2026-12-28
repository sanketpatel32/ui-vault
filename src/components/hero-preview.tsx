import { useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { useLocalPhoto } from "@/lib/use-local-photo";
import { PhotoButton } from "./local-photo";
import { Button } from "./ui/button";

interface Scene {
  title: string;
  subtitle: string;
  srTitle: string;
  mobileVisualClassName: string;
  description: string;
  showBadges: boolean;
  renderCta: () => ReactNode;
}

export function HeroPreview({
  effect,
  children,
  useLogo = true,
}: {
  effect: string;
  useLogo?: boolean;
  children: (content: Scene, speed: number, image: string) => ReactNode;
}) {
  const [paused, setPaused] = useState(false);
  const [value, setValue] = useState(1);
  const logo = useLocalPhoto(useLogo);
  const image = logo.photo?.src ?? import.meta.env.BASE_URL + "favicon.svg";
  return (
    <div className="isolate w-full min-w-0">
      {children(
        {
          title: effect,
          mobileVisualClassName: "relative bottom-auto z-0 h-56 [&>div:first-child]:hidden",
          subtitle: useLogo ? "Logo preview" : "Pattern preview",
          srTitle: effect + " hero",
          description: useLogo
            ? paused
              ? "Press Play to preview changes to the logo."
              : "Try a logo with a transparent background. Your image stays local."
            : "Change the speed to see how the moving pattern reads beside a headline.",
          showBadges: false,
          renderCta: () => (
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <Button type="button" onClick={() => setPaused(!paused)}>
                {paused ? <Play /> : <Pause />}
                {paused ? "Play" : "Pause"}
              </Button>
              {useLogo && <PhotoButton picker={logo} label="Open logo" />}
              {logo.photo && (
                <Button type="button" variant="outline" onClick={logo.clear}>
                  Restore
                </Button>
              )}
            </div>
          ),
        },
        paused ? 0 : value,
        image,
      )}
      <label className="mx-auto flex max-w-xs items-center justify-center gap-3 px-2 py-3 text-sm">
        <span className="shrink-0 text-xs text-muted-fg">Speed</span>
        <input
          aria-label="Shader speed"
          type="range"
          className="min-w-0 flex-1 accent-accent-solid"
          min="0.1"
          step="0.1"
          max="2"
          value={value}
          onChange={(e) => setValue(e.target.valueAsNumber)}
        />
        <span className="text-xs tabular-nums">{value.toFixed(1)}×</span>
      </label>
      {logo.error && (
        <p role="alert" className="text-center text-sm text-warning-text">
          {logo.error}
        </p>
      )}
    </div>
  );
}
