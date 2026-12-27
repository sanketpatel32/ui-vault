export const defaultMessage = "Here’s what I found in your project.";

export type LoaderKind = "text" | "inline" | "image";

export function loaderCode(
  kind: LoaderKind,
  variant: string,
  speed = 1,
  text = defaultMessage,
  compact = false,
) {
  if (!/^[a-z-]+$/.test(variant) || !(speed > 0 && speed <= 2))
    throw Error("Invalid loader settings");
  const name = kind === "inline" ? "InlineLoader" : kind === "text" ? "TextLoader" : "ImageLoader";
  const attributes =
    kind === "text"
      ? "text={" + JSON.stringify(text).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e") + "}"
      : kind === "image"
        ? compact
          ? 'size={88} radius={12} label="Loading image"'
          : 'size={144} radius={16} label="Loading image"'
        : compact
          ? 'size={42} label="Loading"'
          : 'size={36} label="Loading"';
  return [
    "import { " + name + ' } from "generative-loaders";',
    'import "generative-loaders/styles.css";',
    "",
    "export function LoadingState() {",
    "  return <" +
      name +
      ' variant="' +
      variant +
      '" speed={' +
      speed +
      '} color="currentColor" ' +
      attributes +
      " />;",
    "}",
  ].join("\n");
}

export function spinnerCode(name: string, size = 56, duration?: number, color = "") {
  if (
    !/^[A-Z][A-Za-z0-9]*$/.test(name) ||
    (color && !/^#[a-f0-9]{6}$/i.test(color)) ||
    !Number.isInteger(size) ||
    size < 12 ||
    size > 96 ||
    (duration !== undefined && (!Number.isInteger(duration) || duration < 300 || duration > 4000))
  )
    throw Error("Invalid spinner settings");
  const timing = duration === undefined ? "" : " duration={" + duration + "}";
  return [
    "import { " + name + ' } from "loading-dev";',
    "",
    "export function LoadingIndicator() {",
    "  return (",
    '    <span role="status" aria-label="Loading">',
    "      <" +
      name +
      " size={" +
      size +
      "}" +
      timing +
      (color ? ' color="' + color + '"' : "") +
      " />",
    "    </span>",
    "  );",
    "}",
  ].join("\n");
}

export type IndicatorSettings =
  | { indicator: "spinner"; size: number; duration: number; color: string }
  | { indicator: "loader"; speed: number; text: string };

export function loadingExample(
  id: string,
  mode: "project" | "lab" | IndicatorSettings = "project",
) {
  const settings = typeof mode === "object" ? mode : undefined;
  const lab = mode === "lab";
  const spinner = id.match(/^loadingdev-([a-z0-9-]+)$/);
  if (spinner) {
    if (settings?.indicator === "loader") throw Error("Choose a loader");
    const name = spinner[1]
      .split("-")
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join("");
    return (
      "// https://loading.dev/spinners/" +
      spinner[1] +
      " · MIT\n" +
      spinnerCode(name, settings?.size ?? (lab ? 48 : 56), settings?.duration, settings?.color) +
      (lab ? "" : "\n\nexport default LoadingIndicator;\n")
    );
  }
  const loader = id.match(/^genloaders-(inline|text|image)-([a-z-]+)$/);
  if (loader) {
    if (settings?.indicator === "spinner") throw Error("Choose a spinner");
    return (
      "// https://generativeloaders.com/#loaders · MIT\n" +
      loaderCode(
        loader[1] as LoaderKind,
        loader[2],
        settings?.speed ?? 1,
        settings?.text ?? (lab ? "Loading…" : defaultMessage),
        lab,
      ) +
      (lab ? "" : "\n\nexport default LoadingState;\n")
    );
  }
  throw Error("Unknown loading example");
}
