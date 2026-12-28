import { useEffect, useState, useRef, useSyncExternalStore, type ComponentType } from "react";
import { MotionConfig } from "framer-motion";

function subscribeMotion(update: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function subscribeTheme(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

type SymbolProps = {
  theme?: "light" | "dark";
  shimmerColor?: "light" | "dark";
  className?: string;
};

export function AmicroStatus({
  indicator: Indicator,
  label,
  scale,
  paused = false,
  skeleton = false,
  wide = false,
}: {
  indicator: ComponentType<SymbolProps>;
  label: string;
  scale: number;
  paused?: boolean;
  skeleton?: boolean;
  wide?: boolean;
}) {
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
  const theme = dark ? "dark" : "light";
  const box = useRef<HTMLDivElement>(null);
  const [maxScale, setMaxScale] = useState(Infinity);
  useEffect(() => {
    const el = box.current;
    if (!wide || !el) return;
    // Wave Physics has a fixed 292px track and scales it at two breakpoints.
    const fit = () =>
      setMaxScale(
        el.clientWidth / (window.innerWidth < 640 ? 176 : window.innerWidth < 768 ? 219 : 292),
      );
    const resize = new ResizeObserver(fit);
    resize.observe(el);
    fit();
    window.addEventListener("resize", fit);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [wide]);
  return (
    <div
      ref={box}
      role="status"
      className="grid w-full min-w-0 grid-cols-1 justify-items-center gap-4 text-center text-sm"
    >
      {!reduced && !paused && (
        <div
          aria-hidden="true"
          className="grid max-w-full min-w-0 grid-cols-1 place-items-center"
          style={{ zoom: wide ? Math.min(maxScale, scale / 100) : scale / 100 }}
        >
          <MotionConfig reducedMotion="user">
            <Indicator
              theme={theme}
              shimmerColor={theme}
              className={skeleton ? "h-10 w-32" : undefined}
            />
          </MotionConfig>
        </div>
      )}
      <span
        className={label || reduced || paused ? "max-w-full [overflow-wrap:anywhere]" : "sr-only"}
      >
        {label || (paused ? "Paused" : "Loading…")}
      </span>
    </div>
  );
}
