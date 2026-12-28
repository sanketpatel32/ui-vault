// https://streamdown.ai — Apache-2.0 (github.com/vercel/streamdown). Cataloged 2026-11-22.
// 1 core component + 4 official plugins. remend (the Markdown "healer") is a parser utility, not UI — noted on the source.
import type { UIEntry } from "../types";

export const streamdown: UIEntry[] = [
  {
    id: "streamdown-markdown",
    previewKey: "streamdown-markdown",
    name: "Streamdown",
    description:
      "Replay a streamed chat reply or drag the progress slider to see how partial Markdown, emphasis and task lists render as the message arrives.",
    source: "streamdown",
    sourceUrl: "https://streamdown.ai/docs",
    sourceCategory: "Core",
    category: "chat",
    tags: ["streamdown", "project-zip", "markdown", "streaming", "ai"],
    license: "free",
    previewMode: "live",
    install: "npm install streamdown",
  },
  {
    id: "streamdown-code",
    previewKey: "streamdown-code",
    name: "Code Plugin",
    description:
      "Switch between TypeScript, Python and CSS to compare Shiki syntax highlighting in fenced Markdown code blocks.",
    source: "streamdown",
    sourceUrl: "https://streamdown.ai/docs/plugins/code",
    sourceCategory: "Plugins",
    category: "chat",
    tags: ["streamdown", "project-zip", "markdown", "code", "shiki", "plugin"],
    license: "free",
    previewMode: "live",
    install: "npm install streamdown @streamdown/code",
  },
  {
    id: "streamdown-math",
    previewKey: "streamdown-math",
    name: "Math Plugin",
    description:
      "Adjust the sides of a right triangle and see the calculation update in a KaTeX equation.",
    source: "streamdown",
    sourceUrl: "https://streamdown.ai/docs/plugins/math",
    sourceCategory: "Plugins",
    category: "chat",
    tags: ["streamdown", "project-zip", "markdown", "math", "katex", "plugin"],
    license: "free",
    previewMode: "live",
    install: "npm install streamdown @streamdown/math katex",
  },
  {
    id: "streamdown-mermaid",
    previewKey: "streamdown-mermaid",
    name: "Mermaid Plugin",
    description:
      "Switch between a review flow, message sequence and delivery states. Show the Mermaid source for each diagram.",
    source: "streamdown",
    sourceUrl: "https://streamdown.ai/docs/plugins/mermaid",
    sourceCategory: "Plugins",
    category: "chat",
    tags: ["streamdown", "project-zip", "markdown", "mermaid", "diagrams", "plugin"],
    license: "free",
    previewMode: "live",
    install: "npm install streamdown @streamdown/mermaid",
  },
  {
    id: "streamdown-cjk",
    previewKey: "streamdown-cjk",
    name: "CJK Plugin",
    description:
      "Check emphasis and punctuation in Chinese, Japanese and Korean Markdown with the CJK plugin.",
    source: "streamdown",
    sourceUrl: "https://streamdown.ai/docs/plugins/cjk",
    sourceCategory: "Plugins",
    category: "chat",
    tags: ["streamdown", "project-zip", "markdown", "cjk", "i18n", "plugin"],
    license: "free",
    previewMode: "live",
    install: "npm install streamdown @streamdown/cjk",
  },
];
