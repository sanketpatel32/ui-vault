export const avatarShapes = [
  { label: "Circle", value: "rounded-full" },
  { label: "Rounded", value: "rounded-xl" },
  { label: "Square", value: "rounded-none" },
];

const graphemes =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

function first(text: string) {
  return graphemes?.segment(text).containing(0)?.segment ?? Array.from(text)[0] ?? "";
}

export function avatarInitials(name: string) {
  const words = name.trim().split(/\s+/);
  return (
    (first(words[0]) + (words.length > 1 ? first(words[words.length - 1]) : "")).toUpperCase() ||
    "?"
  );
}

function expression(value: string) {
  return "{" + JSON.stringify(value).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e") + "}";
}

export function avatarCode(name: string, shape: number) {
  return [
    '<Avatar className="size-12 ' + avatarShapes[shape].value + '">',
    '  <AvatarImage className="object-cover" src="/avatar.png" alt=' +
      expression(name.trim() || "User") +
      " />",
    '  <AvatarFallback className="bg-indigo-200 text-base font-semibold text-indigo-950">',
    "    " + expression(avatarInitials(name)),
    "  </AvatarFallback>",
    "</Avatar>",
  ].join("\n");
}
