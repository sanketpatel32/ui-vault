import type { UIEntry } from "../types";

const examples = [
  {
    slug: "composer",
    name: "Toast Composer",
    description:
      "Choose a message, tone, position and duration. Preview the notification and copy React code with your settings.",
    tags: ["success", "warning", "error", "customize"],
  },
  {
    slug: "archive-undo",
    name: "Archive with Undo",
    description:
      "Archive messages and undo each action from its own notification. Restore a message even after the toast disappears.",
    tags: ["inbox", "undo", "restore", "action"],
  },
  {
    slug: "clipboard",
    name: "Clipboard Feedback",
    description:
      "Show progress and success for a real clipboard write. If access is blocked, select the text for manual copying and offer a retry.",
    tags: ["copy", "clipboard", "progress", "retry", "error"],
  },
];

export const sonner: UIEntry[] = examples.map(({ slug, name, description, tags }) => ({
  id: "sonner-" + slug,
  previewKey: "sonner-" + slug,
  source: "sonner",
  name,
  category: "feedback",
  description,
  tags: ["sonner", "toast", "notification", "project-zip", ...tags],
  sourceUrl: "https://sonner.emilkowal.ski/toast",
  sourceCategory: "Notifications",
  license: "mit",
  previewMode: "live",
  install: "npm install sonner@2",
}));
