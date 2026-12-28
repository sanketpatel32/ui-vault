import type { UIEntry } from "../types";

// Original UI Vault examples using the MIT react-dropzone package.
const examples = [
  {
    slug: "file-upload",
    name: "File Upload",
    category: "forms",
    description:
      "Choose or drop up to five local documents. Check types and sizes, skip duplicates and remove attachments without uploading them.",
    tags: ["attachment", "file", "validation", "multiple"],
  },
  {
    slug: "image-upload",
    name: "Image Upload",
    category: "forms",
    description:
      "Drop a JPEG, PNG or WebP image to check dimensions and size. Add alt text and copy the matching React image tag.",
    tags: ["image", "preview", "alt-text", "dimensions"],
  },
  {
    slug: "json-explorer",
    name: "JSON Explorer",
    category: "data-display",
    description:
      "Explore a local JSON file one level at a time. Filter keys, inspect values and select the JavaScript path to copy it.",
    tags: ["json", "tree", "inspector", "file", "search"],
  },
];

export const dropzone: UIEntry[] = examples.map(({ slug, name, category, description, tags }) => ({
  id: "dropzone-" + slug,
  previewKey: "dropzone-" + slug,
  source: "dropzone",
  name,
  category,
  description,
  tags: ["dropzone", "drag-and-drop", "project-zip", ...tags],
  sourceUrl: "https://github.com/react-dropzone/react-dropzone#usage",
  sourceCategory: "File selection",
  license: "mit",
  previewMode: "live",
  install: "npm install react-dropzone@20",
}));
