import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

const highlighter = createHighlighterCore({
  engine: createJavaScriptRegexEngine(),
  themes: [import("shiki/themes/github-dark.mjs")],
  langs: [import("shiki/langs/tsx.mjs"), import("shiki/langs/css.mjs")],
});

export async function highlightDemo(code: string, path: string) {
  const syntax = await highlighter;
  return syntax.codeToTokensBase(code, {
    lang: path.endsWith(".css") ? "css" : "tsx",
    theme: "github-dark",
  });
}
