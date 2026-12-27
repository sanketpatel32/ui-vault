// Keep snapshots limited to layout and appearance. Never export text, form
// values, user-defined attributes, content, custom properties or image URLs.
const groups = {
  Layout: ["display", "box-sizing", "padding", "margin", "gap", "align-items", "justify-content"],
  Type: ["font-family", "font-size", "font-weight", "line-height", "letter-spacing", "text-align"],
  Appearance: ["color", "background-color", "border", "border-radius", "box-shadow", "opacity"],
};

export function styleGroups(style: Pick<CSSStyleDeclaration, "getPropertyValue">) {
  return Object.entries(groups).map(([title, names]) => ({
    title,
    rows: names
      .map((name) => ({ name, value: style.getPropertyValue(name) }))
      .filter(({ value }) => value && !/url\s*\(/i.test(value)),
  }));
}

export function styleCss(styles: ReturnType<typeof styleGroups>) {
  const rules = styles.flatMap(({ rows }) =>
    rows.map(({ name, value }) => "  " + name + ": " + value + ";"),
  );
  return [".sample {", ...rules, "}", ""].join("\n");
}

// Frame coordinates are in CSS pixels, independent of preview or display zoom.
export function framePoint(
  bounds: Pick<DOMRect, "left" | "top" | "width" | "height">,
  frame: { clientWidth: number; clientHeight: number },
  x: number,
  y: number,
) {
  return {
    x: ((x - bounds.left) * frame.clientWidth) / bounds.width,
    y: ((y - bounds.top) * frame.clientHeight) / bounds.height,
  };
}

export function measureElement(node: Element, frame: HTMLIFrameElement) {
  const rect = node.getBoundingClientRect();
  const style = node.ownerDocument.defaultView!.getComputedStyle(node);
  return {
    node,
    frame,
    tag: node.localName,
    label: frame.closest("section")?.getAttribute("aria-label") ?? "Preview",
    size: Math.round(rect.width * 10) / 10 + " × " + Math.round(rect.height * 10) / 10 + " px",
    box: {
      left: (rect.left / frame.clientWidth) * 100 + "%",
      top: (rect.top / frame.clientHeight) * 100 + "%",
      width: (rect.width / frame.clientWidth) * 100 + "%",
      height: (rect.height / frame.clientHeight) * 100 + "%",
    },
    styles: styleGroups(style),
  };
}
export type Measurement = ReturnType<typeof measureElement>;

// Pins outlive a demo switch, so keep plain values and release the old frame.
export function styleSample(pick: Measurement, name: string) {
  return {
    title: [name, "<" + pick.tag + ">", pick.label, pick.frame.clientWidth + " px"]
      .filter(Boolean)
      .join(" · "),
    size: pick.size,
    styles: pick.styles,
  };
}
export type StyleSample = ReturnType<typeof styleSample>;

function propertyMap(sample: StyleSample) {
  const map = new Map([["Size", sample.size]]);
  for (const group of sample.styles) for (const row of group.rows) map.set(row.name, row.value);
  return map;
}

export function styleChanges(pinned: StyleSample, current: StyleSample) {
  const a = propertyMap(pinned);
  const b = propertyMap(current);
  const rows = [...new Set([...a.keys(), ...b.keys()])]
    .filter((key) => a.get(key) !== b.get(key))
    .map((name) => ({
      name,
      before: a.get(name) ?? "Unavailable",
      after: b.get(name) ?? "Unavailable",
    }));
  const report = [
    "Pinned — " + pinned.title,
    "Current — " + current.title,
    "",
    ...rows.map(({ name, before, after }) => name + ": " + before + " → " + after),
  ].join("\n");
  return { rows, report };
}

export function nextElement(doc: Document, current?: Element, reverse = false) {
  const root = doc.querySelector(".preview-dots");
  if (!root) return;
  const walk = doc.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, (node) => {
    const el = node as Element;
    const rect = el.getBoundingClientRect();
    return rect.width &&
      rect.height &&
      rect.bottom > 0 &&
      rect.right > 0 &&
      rect.left < doc.documentElement.clientWidth &&
      rect.top < doc.documentElement.clientHeight &&
      doc.defaultView?.getComputedStyle(el).visibility === "visible"
      ? NodeFilter.FILTER_ACCEPT
      : NodeFilter.FILTER_SKIP;
  });
  if (current && root.contains(current)) walk.currentNode = current;
  if (!reverse) {
    const next = walk.nextNode();
    if (next) return next as Element;
    walk.currentNode = root;
    return walk.nextNode() as Element | null;
  }
  const previous = walk.previousNode();
  if (previous && previous !== root) return previous as Element;
  walk.currentNode = root;
  while (walk.lastChild()) {
    /* descend to the last visible element */
  }
  return walk.currentNode !== root ? (walk.currentNode as Element) : undefined;
}
