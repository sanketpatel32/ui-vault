export function overflow(
  root: Pick<HTMLElement, "clientWidth" | "clientHeight" | "scrollWidth" | "scrollHeight">,
) {
  return {
    x: Math.max(0, root.scrollWidth - root.clientWidth),
    y: Math.max(0, root.scrollHeight - root.clientHeight),
  };
}

export function inspectFrame(frame: HTMLIFrameElement) {
  const doc = frame.contentDocument;
  const root = doc?.documentElement;
  const label = frame.closest("section")?.getAttribute("aria-label") ?? "Preview";
  const width = frame.clientWidth;
  const height = frame.clientHeight;
  if (!doc || !root || doc.querySelector("[data-preview-error]"))
    return { label, width, height, error: "Preview unavailable" };
  if (
    !root.clientWidth ||
    !doc.querySelector(".preview-dots") ||
    doc.querySelector("[data-route-loading]") ||
    doc.fonts.status === "loading"
  ) {
    return { label, width, height, error: "Still loading. Run again when the demo appears." };
  }
  return { label, width, height, extra: overflow(root) };
}

export type LayoutResult = ReturnType<typeof inspectFrame>;
export function describeLayout(result: LayoutResult) {
  if (!result.extra) return result.error;
  const { x, y } = result.extra;
  return [
    x ? x + " px wider than the viewport" : "No horizontal overflow",
    y ? y + " px of vertical scrolling" : "Fits vertically",
  ].join(" · ");
}
export function layoutReport(
  name: string,
  link: string,
  settings: { text: number; rtl: boolean },
  results: LayoutResult[],
) {
  return [
    "# Layout check — " + name,
    "",
    "Root font size " + settings.text + "% · " + (settings.rtl ? "Right to left" : "Left to right"),
    ...results.map(
      (row) =>
        "- " + row.label + " (" + row.width + " × " + row.height + " px) — " + describeLayout(row),
    ),
    "",
    "Measured document scroll area before preview zoom. Internal clipping and nested scrolling are not measured.",
    "",
    link,
  ].join("\n");
}
