import type { UIEntry } from "../types";
const examples = [
  {
    slug: "task-priority",
    name: "Sortable Task List",
    category: "data-display",
    description:
      "Drag a task to change its priority, add new items and clear completed work. Keyboard moves keep checkboxes attached to the right task.",
    tags: ["task", "list", "priority", "checklist"],
  },
  {
    slug: "sortable-columns",
    name: "Table Column Order",
    category: "data-display",
    description:
      "Choose visible columns and move them into a new order. The table updates immediately and always keeps one column visible.",
    tags: ["table", "columns", "visibility", "data-grid"],
  },
  {
    slug: "gradient-stops",
    name: "Gradient Stop Editor",
    category: "forms",
    description:
      "Reorder four editable color stops, adjust the angle and copy the resulting CSS linear gradient.",
    tags: ["gradient", "color", "css", "background", "palette"],
  },
];

export const dndkit: UIEntry[] = examples.map(({ slug, name, category, description, tags }) => ({
  id: "dndkit-" + slug,
  previewKey: "dndkit-" + slug,
  name,
  category,
  description,
  source: "dndkit",
  tags: ["dndkit", "sortable", "drag-and-drop", "reorder", "keyboard", "project-zip", ...tags],
  sourceUrl: "https://dndkit.com/legacy/presets/sortable/overview/",
  sourceCategory: "Sortable",
  license: "mit",
  previewMode: "live",
  install: "npm install @dnd-kit/core@6.3.1 @dnd-kit/sortable@10.0.0 @dnd-kit/utilities@3.2.2",
}));
