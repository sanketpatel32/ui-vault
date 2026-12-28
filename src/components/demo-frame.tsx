import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { version } from "@/lib/release";
import { accentPair, type Accent, type Hex } from "@/lib/accent";

interface Props {
  name: string;
  previewKey: string;
  theme: "light" | "dark";
  dots?: boolean;
  lazy?: boolean;
  rtl?: boolean;
  text?: number;
  accent?: Accent;
  accentInk?: Hex;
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
  lazy = false,
  rtl = false,
  text = 100,
  accent = "default",
  accentInk,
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
    root.dir = rtl ? "rtl" : "ltr";
    root.style.fontSize = text === 100 ? "" : text + "%";
    const pair = accentPair(accent);
    for (const key of ["--accent", "--accent-solid", "--ring"]) {
      root.style.setProperty(key, pair?.color ?? "");
    }
    root.style.setProperty("--accent-fg", accentInk ?? pair?.ink ?? "");
  }, [theme, dots, accent, rtl, text, accentInk]);
  useLayoutEffect(apply, [apply]);
  const url =
    import.meta.env.BASE_URL +
    "?" +
    new URLSearchParams({ preview: previewKey, theme: initialTheme, v: version }).toString();
  return (
    <iframe
      ref={frame}
      loading={lazy ? "lazy" : "eager"}
      title={name + " interactive preview"}
      onLoad={apply}
      src={url}
      className={className}
      style={style}
    />
  );
}
