import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { accents } from "@/lib/viewport";

interface Props {
  name: string;
  previewKey: string;
  theme: "light" | "dark";
  dots?: boolean;
  accent?: keyof typeof accents;
  className?: string;
  style?: CSSProperties;
}

// The frame and host are same-origin. Styling the document in place keeps demo inputs,
// scroll positions and open menus intact across theme and viewport changes.
export function DemoFrame({
  name,
  previewKey,
  theme,
  dots = true,
  accent = "default",
  className,
  style,
}: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [initialTheme] = useState(theme);
  const apply = useCallback(() => {
    const root = frame.current?.contentDocument?.documentElement;
    if (!root) return;
    root.classList.toggle("dark", theme === "dark");
    root.toggleAttribute("data-solid-preview", !dots);
    const color = accents[accent];
    for (const key of ["--accent", "--accent-solid", "--ring"]) {
      root.style.setProperty(key, color);
    }
    root.style.setProperty(
      "--accent-fg",
      color ? (accent === "amber" || accent === "mint" ? "#101114" : "#fff") : "",
    );
  }, [theme, dots, accent]);
  useLayoutEffect(apply, [apply]);
  const url =
    import.meta.env.BASE_URL +
    "?" +
    new URLSearchParams({ preview: previewKey, theme: initialTheme }).toString();
  return (
    <iframe
      ref={frame}
      title={name + " interactive preview"}
      onLoad={apply}
      src={url}
      className={className}
      style={style}
    />
  );
}
