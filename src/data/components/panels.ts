import type { UIEntry } from "../types";
const demos: [
  slug: string,
  name: string,
  category: string,
  description: string,
  tags: string[],
  section: string,
][] = [
  [
    "resizable",
    "Resizable",
    "sections-misc",
    "Choose a color palette and resize its details pane. Switch between split and stacked layouts or set the ratio with one click.",
    ["split", "palette", "orientation"],
    "group",
  ],
  [
    "resizable-sidebar",
    "Resizable Sidebar",
    "navigation",
    "Collapse a project sidebar to a compact icon rail. Open a section and restore the sidebar to its previous width.",
    ["sidebar", "collapse", "rail"],
    "panel",
  ],
  [
    "resizable-editor",
    "Resizable Editor",
    "forms",
    "Type a note, see a live formatted preview and resize the editor vertically. Choose writing or reading space with the preset buttons.",
    ["editor", "textarea", "preview", "vertical"],
    "separator",
  ],
];
export const panels: UIEntry[] = demos.map(
  ([slug, name, category, description, tags, section]) => ({
    id: "panels-" + slug,
    previewKey: "panels-" + slug,
    source: "panels",
    name,
    description,
    category,
    sourceUrl: "https://github.com/bvaughn/react-resizable-panels/tree/4.12.3#" + section,
    sourceCategory: "Layout",
    tags: ["resizable", "panels", "layout", "project-zip", ...tags],
    license: "mit",
    previewMode: "live",
    install: "npm install react-resizable-panels@4",
  }),
);
